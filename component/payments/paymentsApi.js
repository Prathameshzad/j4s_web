import toast from 'react-hot-toast';
import axiosClient from '@/lib/axiosClient';

/**
 * Small helpers for the family "Fees" pages (parent / student side of /api/web/payments).
 * See backend/docs/PAYMENTS.md §5.2. Money arrives as integer paise; amounts we send are
 * rupee strings exactly as typed ("1250.50"), never floats.
 */

const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

/** 125050 → "₹1,250.50" */
export const formatPaise = (paise) => INR.format((Number(paise) || 0) / 100);

const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const DATE_TIME = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const formatDate = (v) => {
    if (!v) return '—';
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? '—' : DATE.format(d);
};

export const formatDateTime = (v) => {
    if (!v) return '—';
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? '—' : DATE_TIME.format(d);
};

/** Same rule as the server: up to 9 rupee digits and at most 2 paise digits. */
export const RUPEE_RE = /^\d{1,9}(\.\d{1,2})?$/;

/**
 * "1250.5" → 125050, using integer maths only (for checking limits on screen).
 * Returns null when the text is not a valid amount.
 */
export const rupeeStringToPaise = (text) => {
    const s = String(text ?? '').trim();
    if (!RUPEE_RE.test(s)) return null;
    const [rupees, paise = ''] = s.split('.');
    return Number(rupees) * 100 + Number(paise.padEnd(2, '0'));
};

/** 125050 → "1250.50" (for showing a limit in an input hint). */
export const paiseToRupeeString = (paise) => {
    const p = Math.max(0, Math.trunc(Number(paise) || 0));
    return `${Math.floor(p / 100)}.${String(p % 100).padStart(2, '0')}`;
};

/** Query params for a parent acting for a child; a student sends nothing. */
export const studentParams = (studentId) => (studentId ? { studentId } : undefined);

/**
 * The message to show for a failed request. Handles blob responses (PDF downloads),
 * whose error body is JSON inside a Blob.
 */
export const errorMessage = async (err, fallback = 'Something went wrong. Please try again.') => {
    const res = err?.response;
    if (!res) return err?.message === 'Network Error' ? 'You seem to be offline. Please check your connection.' : fallback;
    let data = res.data;
    if (typeof Blob !== 'undefined' && data instanceof Blob) {
        try {
            data = JSON.parse(await data.text());
        } catch {
            data = null;
        }
    }
    const msg = data && typeof data.message === 'string' ? data.message : '';
    return msg || fallback;
};

/** Toast an error, unless axiosClient already shows its own (rate limit). */
export const toastError = async (err, fallback) => {
    if (err?.response?.status === 429) return;
    toast.error(await errorMessage(err, fallback));
};

const safeFileName = (name) => String(name || 'document').replace(/[^A-Za-z0-9._-]+/g, '-').slice(0, 80);

/**
 * Downloads a PDF that needs the bearer token: fetch it through axiosClient as a blob,
 * click a temporary <a download>, then free the object URL.
 */
export const downloadPdf = async (path, params, fileName) => {
    const res = await axiosClient.get(path, { params, responseType: 'blob' });
    const blob = res.data instanceof Blob ? res.data : new Blob([res.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    try {
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeFileName(fileName)}.pdf`;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
    } finally {
        // Give the browser a moment to start the download before freeing the blob.
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
};

export const downloadInvoicePdf = (invoice, studentId) =>
    downloadPdf(`/payments/invoices/${encodeURIComponent(invoice.id)}/pdf`, studentParams(studentId), `Invoice-${invoice.invoiceNumber || invoice.id}`);

export const downloadReceiptPdf = (payment, studentId) =>
    downloadPdf(`/payments/receipts/${encodeURIComponent(payment.id)}`, studentParams(studentId), `Receipt-${payment.receiptNumber || payment.id}`);

/** Invoice status → badge text and colour. */
export const invoiceStatus = (inv) => {
    if (inv.status === 'CANCELLED') return { label: 'Cancelled', variant: 'neutral' };
    if (inv.status === 'PAID') return { label: 'Paid', status: 'PAID' };
    if (inv.isOverdue) return { label: 'Overdue', status: 'OVERDUE' };
    if (inv.status === 'PARTIALLY_PAID') return { label: 'Part paid', status: 'PARTIAL' };
    return { label: 'Due', status: 'PENDING' };
};

const METHOD_LABEL = {
    CASH: 'Cash', CHEQUE: 'Cheque', DEMAND_DRAFT: 'Demand draft', UPI: 'UPI', BANK_TRANSFER: 'Bank transfer',
    CARD: 'Card', OTHER: 'Other', NETBANKING: 'Net banking', WALLET: 'Wallet', EMI: 'EMI', ONLINE: 'Online',
};
const GATEWAY_LABEL = { card: 'card', upi: 'UPI', netbanking: 'net banking', wallet: 'wallet', emi: 'EMI', paylater: 'pay later' };

/** "Online · UPI", "Cash at school"… */
export const paymentMethodLabel = (p) => {
    if (p.source === 'ONLINE') {
        const g = p.gatewayMethod ? GATEWAY_LABEL[String(p.gatewayMethod).toLowerCase()] || String(p.gatewayMethod).toLowerCase() : '';
        return g ? `Online · ${g}` : 'Online';
    }
    const m = METHOD_LABEL[p.method] || 'Other';
    return `${m} at school`;
};

/** Payment status → badge text and colour. */
export const paymentStatus = (p) => {
    if (p.status === 'REVERSED') return { label: 'Reversed', variant: 'neutral' };
    if (p.refundedPaise > 0 && p.refundedPaise >= p.amountPaise) return { label: 'Refunded', variant: 'info' };
    if (p.refundedPaise > 0) return { label: 'Part refunded', variant: 'info' };
    return { label: 'Paid', status: 'PAID' };
};

export const canPayOnline = (inv, online) =>
    !!online?.enabled && inv.status !== 'CANCELLED' && Number(inv.outstandingPaise) > 0;

/** The school's gateway name, e.g. "PhonePe"; null when unknown. */
export const gatewayName = (online) => {
    const n = typeof online?.providerName === 'string' ? online.providerName.trim() : '';
    return n ? n.slice(0, 40) : null;
};

/** "Pay securely with PhonePe", or "Pay online" when the gateway is unknown. */
export const payWithLabel = (online) => {
    const n = gatewayName(online);
    return n ? `Pay securely with ${n}` : 'Pay online';
};

/** One-line note shown near the Pay buttons. */
export const gatewayNote = (online) => {
    const n = gatewayName(online);
    return `You'll be taken to ${n ? `${n}'s` : "the payment gateway's"} secure page to pay, then brought back here.`;
};