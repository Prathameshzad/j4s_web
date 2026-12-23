'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import axiosClient from '@/lib/axiosClient';
import { errorMessage } from './paymentsApi';

/**
 * Website checkout for school fees, for any gateway the school uses (Razorpay, Cashfree, PayU,
 * PhonePe, CCAvenue, Easebuzz …).
 *
 *  1. POST /payments/orders with a fresh idempotency key per tap. The server works out the
 *     amount from the invoice; we only send the part-payment amount the payer typed.
 *  2. Remember the order in sessionStorage, then send this tab to the server's `checkoutUrl`.
 *     That hosted page runs the school's gateway and, when the payer finishes or cancels, sends
 *     the browser back to /dashboard/payments?orderId=…&status=….
 *  3. Back on the Fees page, `resume()` polls GET /payments/orders/:id (the server asks the
 *     gateway itself). The `status` in the return URL is only a hint.
 *
 * Nothing is ever shown as paid unless the server says PAID.
 */

const STORAGE_KEY = 'sd.feeCheckout.v1';
const ENTRY_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const POLL_EVERY_MS = 2000;
const POLL_FOR_MS = 30000;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

/** UUID v4; falls back to getRandomValues where randomUUID is missing (older browsers, http). */
const newIdempotencyKey = () => {
    const c = typeof window !== 'undefined' ? window.crypto : undefined;
    if (c?.randomUUID) return c.randomUUID();
    if (!c?.getRandomValues) throw new Error('Your browser cannot make secure payments. Please update it and try again.');
    const b = c.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** Only a well-formed https URL (http too outside production) may take the payer away. */
const safeCheckoutUrl = (raw) => {
    if (typeof raw !== 'string' || !raw) return null;
    const allowHttp = process.env.NODE_ENV !== 'production';
    if (!raw.startsWith('https://') && !(allowHttp && raw.startsWith('http://'))) return null;
    try {
        const u = new URL(raw);
        if (u.protocol !== 'https:' && !(allowHttp && u.protocol === 'http:')) return null;
        if (u.username || u.password) return null;
        return u.toString();
    } catch {
        return null;
    }
};

/** @typedef {{ orderId: string, invoiceId: string, studentId: string | null, startedAt: number, invoiceNumber?: string, invoiceTitle?: string }} Entry */

/** @returns {Entry | null} */
export const readCheckoutEntry = () => {
    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const e = JSON.parse(raw);
        const fresh = e && isUuid(e.orderId) && typeof e.startedAt === 'number' && Date.now() - e.startedAt < ENTRY_MAX_AGE_MS;
        if (!fresh) {
            window.sessionStorage.removeItem(STORAGE_KEY);
            return null;
        }
        return e;
    } catch {
        return null;
    }
};

export const clearCheckoutEntry = () => {
    try {
        window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        /* storage blocked: nothing to clear */
    }
};

const saveEntry = (/** @type {Entry} */ e) => {
    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(e));
    } catch {
        /* storage blocked: the return URL still carries the order id */
    }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const NOT_COMPLETED =
    'The payment was not completed. If money was taken from your account, it will be matched automatically within a few minutes, or returned by your bank in 5–7 working days.';
const STILL_CONFIRMING = "We're still confirming with your bank; we'll notify you as soon as it's done.";
const CANCELLED = 'You cancelled the payment. No money was taken. You can try again whenever you are ready.';

const IDLE = { phase: 'idle' };

/** Maps the server's order to a result; null while it is still CREATED. */
const resultFor = (o, base) => {
    if (o.status === 'PAID') {
        return { ...base, phase: 'success', paymentId: o.payment?.id, receiptNumber: o.payment?.receiptNumber, amountPaise: o.amountPaise ?? base.amountPaise };
    }
    if (o.status === 'FAILED' || o.status === 'EXPIRED') {
        return { ...base, phase: 'failed', message: o.failureReason ? `${o.failureReason}${String(o.failureReason).endsWith('.') ? '' : '.'} ${NOT_COMPLETED}` : NOT_COMPLETED };
    }
    return null;
};

/**
 * @param {{ studentId?: string | null, onSettled?: () => void }} opts
 * state.phase: idle · starting · redirecting · confirming · success · pending · failed · cancelled · error
 */
export function useFeeCheckout({ studentId, onSettled } = {}) {
    const [state, setState] = useState(IDLE);
    const inFlight = useRef(false);
    // The key for the current tap. Kept only when the server never answered (network
    // error), so tapping again sends the same key and cannot start a second checkout.
    const pendingKey = useRef(/** @type {{ sig: string, key: string } | null} */ (null));
    // False after unmount so a running poll stops updating state.
    const mounted = useRef(false);
    const settledRef = useRef(onSettled);
    useEffect(() => {
        settledRef.current = onSettled;
    }, [onSettled]);

    useEffect(() => {
        // Back button from the gateway page restores this page from the bfcache with the
        // "redirecting" state still set: unlock it.
        const onShow = (e) => {
            if (e.persisted) {
                inFlight.current = false;
                setState((s) => (s.phase === 'starting' || s.phase === 'redirecting' ? IDLE : s));
            }
        };
        mounted.current = true;
        window.addEventListener('pageshow', onShow);
        return () => {
            window.removeEventListener('pageshow', onShow);
            mounted.current = false;
        };
    }, []);

    const settled = useCallback(() => {
        inFlight.current = false;
        try {
            settledRef.current?.();
        } catch {
            /* refreshing the list must not break the result screen */
        }
    }, []);

    /**
     * Asks the server about an order until it settles or `maxMs` runs out.
     * @returns {Promise<boolean>} false if the hook unmounted meanwhile.
     */
    const confirm = useCallback(async (base, { maxMs, cancelledHint }) => {
        setState({ ...base, phase: 'confirming' });
        const until = Date.now() + maxMs;
        let lastErr = null;
        let o = null;
        for (;;) {
            try {
                const res = await axiosClient.get(`/payments/orders/${encodeURIComponent(base.orderId)}`);
                o = res.data?.data || {};
                lastErr = null;
                if (o.invoiceId && !base.invoiceId) base = { ...base, invoiceId: o.invoiceId };
                if (o.amountPaise != null && base.amountPaise == null) base = { ...base, amountPaise: o.amountPaise };
                const r = resultFor(o, base);
                if (!mounted.current) return false;
                if (r) {
                    setState(r);
                    return true;
                }
            } catch (err) {
                // 4xx other than rate limiting will not change on retry.
                const s = err?.response?.status;
                lastErr = err;
                if (s && s >= 400 && s < 500 && s !== 429 && s !== 408) break;
            }
            if (cancelledHint && o) break;
            if (Date.now() + POLL_EVERY_MS > until) break;
            await sleep(POLL_EVERY_MS);
            if (!mounted.current) return false;
        }
        if (!mounted.current) return false;
        if (cancelledHint && o?.status === 'CREATED') {
            setState({ ...base, phase: 'cancelled', message: CANCELLED });
        } else if (lastErr && !o) {
            setState({ ...base, phase: 'pending', message: await errorMessage(lastErr, 'We could not confirm this payment yet. Please check again in a minute.') });
        } else {
            setState({ ...base, phase: 'pending', message: STILL_CONFIRMING });
        }
        return true;
    }, []);

    const pay = useCallback(
        async ({ invoice, amount }) => {
            if (inFlight.current || !invoice?.id) return;
            inFlight.current = true;
            const base = { invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber, invoiceTitle: invoice.title, studentId: studentId || null };
            setState({ ...base, phase: 'starting' });

            const sig = `${invoice.id}|${amount || ''}|${studentId || ''}`;
            let order;
            let url;
            try {
                if (!pendingKey.current || pendingKey.current.sig !== sig) pendingKey.current = { sig, key: newIdempotencyKey() };
                const body = { invoiceId: invoice.id, idempotencyKey: pendingKey.current.key };
                if (studentId) body.studentId = studentId;
                if (amount) body.amount = amount;
                const res = await axiosClient.post('/payments/orders', body);
                order = res.data?.data;
                pendingKey.current = null;
                url = safeCheckoutUrl(order?.checkoutUrl);
                if (!isUuid(order?.orderId) || !url) throw new Error('The payment could not be started. Please try again.');
            } catch (err) {
                // The server answered (even with an error): a new tap gets a new key.
                if (err?.response) pendingKey.current = null;
                setState({ ...base, phase: 'error', message: await errorMessage(err, err?.message || 'The payment could not be started. Please try again.') });
                settled();
                return;
            }

            saveEntry({
                orderId: order.orderId,
                invoiceId: invoice.id,
                studentId: studentId || null,
                startedAt: Date.now(),
                invoiceNumber: invoice.invoiceNumber,
                invoiceTitle: invoice.title,
            });
            setState({ ...base, orderId: order.orderId, amountPaise: order.amountPaise, phase: 'redirecting' });
            // Same tab: the hosted checkout brings the payer back to this page.
            window.location.assign(url);
        },
        [studentId, settled]
    );

    /**
     * Called by the Fees page when the gateway sends the payer back.
     * @param {{ orderId: string, statusHint?: string | null }} p
     */
    const resume = useCallback(
        async ({ orderId, statusHint }) => {
            if (!isUuid(orderId) || inFlight.current) return false;
            inFlight.current = true;
            const e = readCheckoutEntry();
            const mine = e && e.orderId.toLowerCase() === orderId.toLowerCase() ? e : null;
            const base = {
                orderId,
                invoiceId: mine?.invoiceId,
                invoiceNumber: mine?.invoiceNumber,
                invoiceTitle: mine?.invoiceTitle,
                studentId: mine ? mine.studentId : studentId || null,
            };
            const cancelledHint = statusHint === 'cancelled';
            const live = await confirm(base, { maxMs: cancelledHint ? 0 : POLL_FOR_MS, cancelledHint });
            clearCheckoutEntry();
            if (live) settled();
            else inFlight.current = false;
            return live;
        },
        [studentId, confirm, settled]
    );

    /** "Check again" on the pending screen: one status call. */
    const checkAgain = useCallback(async () => {
        if (!state.orderId || inFlight.current) return;
        inFlight.current = true;
        const { orderId, invoiceId, invoiceNumber, invoiceTitle, amountPaise } = state;
        const live = await confirm({ orderId, invoiceId, invoiceNumber, invoiceTitle, amountPaise, studentId: state.studentId }, { maxMs: 0 });
        if (live) settled();
        else inFlight.current = false;
    }, [state, confirm, settled]);

    const reset = useCallback(() => {
        if (!inFlight.current) setState(IDLE);
    }, []);

    return {
        state,
        pay,
        resume,
        checkAgain,
        reset,
        busyInvoiceId: state.phase === 'starting' || state.phase === 'redirecting' ? state.invoiceId : null,
    };
}

export default useFeeCheckout;
