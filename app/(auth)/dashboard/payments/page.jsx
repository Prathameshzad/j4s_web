'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ChevronDown, Download, IndianRupee, Lock, Mail, Phone, School, ShieldCheck, Wallet } from 'lucide-react';
import {
    Badge, Button, Card, PageHeader, SkeletonCard, StatsCard, Tabs, TabsList, TabsTrigger, TabsContent,
    Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/component/ui/CustomUI';
import { DishuEmpty } from '@/components/Dishu';
import { useAuth } from '@/app/context/AuthContext';
import axiosClient from '@/lib/axiosClient';
import { isUuid, useFeeCheckout } from '@/component/payments/useFeeCheckout';
import { PayAmountDialog } from '@/component/payments/PayAmountDialog';
import { PaymentStatusDialog } from '@/component/payments/PaymentStatusDialog';
import { InvoiceDetailDialog } from '@/component/payments/InvoiceDetailDialog';
import { InlineAlert } from '@/component/payments/InlineAlert';
import {
    canPayOnline, downloadInvoicePdf, downloadReceiptPdf, errorMessage, formatDate, formatDateTime, formatPaise, gatewayName, gatewayNote,
    invoiceStatus, payWithLabel, paymentMethodLabel, paymentStatus, studentParams, toastError,
} from '@/component/payments/paymentsApi';

const CELL = '!px-5 !py-4 !font-medium !text-ink-soft !tracking-normal';
const RETURN_STATUSES = ['paid', 'pending', 'failed', 'cancelled', 'expired'];

/**
 * Reads ?orderId=…&status=… after the school's gateway sends the payer back here.
 * Kept in its own component so only it waits on useSearchParams (Suspense).
 */
function CheckoutReturn({ onReturn }) {
    const params = useSearchParams();
    const orderId = params.get('orderId');
    const status = params.get('status');
    const handled = useRef(/** @type {string | null} */ (null));
    useEffect(() => {
        if (!orderId || handled.current === orderId) return;
        handled.current = orderId;
        onReturn(orderId, status);
    }, [orderId, status, onReturn]);
    return null;
}

export default function FeesPage() {
    const { selectedRole, selectedChild } = useAuth();
    const isPayer = selectedRole === 'STUDENT' || selectedRole === 'PARENT';
    // A parent acts for the child picked in the top bar; a student needs nothing.
    const studentId = selectedRole === 'PARENT' ? selectedChild?.id || selectedChild?.studentId || selectedChild?.userId || null : null;
    const needsChild = selectedRole === 'PARENT' && !studentId;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [history, setHistory] = useState(null);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState('');
    const [tab, setTab] = useState('invoices');
    const [policyOpen, setPolicyOpen] = useState(false);
    const [detail, setDetail] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [amountFor, setAmountFor] = useState(null);
    const [amountOpen, setAmountOpen] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [downloading, setDownloading] = useState('');

    // Answers for an earlier child are dropped when the parent switches child mid-request.
    const invoicesReq = useRef(0);
    const historyReq = useRef(0);

    const loadInvoices = useCallback(async () => {
        if (!isPayer || needsChild) return;
        const req = ++invoicesReq.current;
        setLoading(true);
        try {
            const res = await axiosClient.get('/payments/invoices', { params: studentParams(studentId) });
            if (req !== invoicesReq.current) return;
            setData(res.data?.data || null);
            setError('');
        } catch (err) {
            const msg = await errorMessage(err, 'Your fees could not be loaded. Please try again.');
            if (req === invoicesReq.current) setError(msg);
        } finally {
            if (req === invoicesReq.current) setLoading(false);
        }
    }, [isPayer, needsChild, studentId]);

    const loadHistory = useCallback(async () => {
        if (!isPayer || needsChild) return;
        const req = ++historyReq.current;
        setHistoryLoading(true);
        try {
            const res = await axiosClient.get('/payments/history', { params: studentParams(studentId) });
            if (req !== historyReq.current) return;
            setHistory(Array.isArray(res.data?.data) ? res.data.data : []);
            setHistoryError('');
        } catch (err) {
            const msg = await errorMessage(err, 'Your payment history could not be loaded.');
            if (req === historyReq.current) setHistoryError(msg);
        } finally {
            if (req === historyReq.current) setHistoryLoading(false);
        }
    }, [isPayer, needsChild, studentId]);

    // New child (or first visit): start over.
    useEffect(() => {
        setData(null);
        setHistory(null);
        setDetailOpen(false);
        setAmountOpen(false);
        // Starts the request; state is set when the answer arrives.
        loadInvoices();
    }, [loadInvoices]);

    useEffect(() => {
        if (tab === 'history' && history === null) loadHistory();
    }, [tab, history, loadHistory]);

    const refreshAll = useCallback(() => {
        loadInvoices();
        setReloadKey((k) => k + 1);
        if (tab === 'history' || history !== null) loadHistory();
    }, [loadInvoices, loadHistory, tab, history]);

    const checkout = useFeeCheckout({ studentId, onSettled: refreshAll });
    const { resume } = checkout;
    const router = useRouter();
    const pathname = usePathname();

    // Back from the gateway: confirm with the server, then drop the query parameters.
    // The orderId must be a UUID; the status is only a hint, never proof of payment.
    const handleReturn = useCallback(
        async (rawOrderId, rawStatus) => {
            try {
                if (isUuid(rawOrderId)) {
                    const hint = RETURN_STATUSES.includes(rawStatus) ? rawStatus : null;
                    await resume({ orderId: rawOrderId, statusHint: hint });
                }
            } finally {
                router.replace(pathname || '/dashboard/payments', { scroll: false });
            }
        },
        [resume, router, pathname]
    );

    const online = data?.online;
    const invoices = useMemo(() => data?.invoices || [], [data]);

    const startPay = (inv) => {
        setDetailOpen(false);
        const balance = Number(inv.outstandingPaise) || 0;
        const min = Math.max(100, Number(online?.minPartialAmountPaise) || 0);
        if (online?.allowPartialPayments && balance > min) {
            setAmountFor(inv);
            setAmountOpen(true);
        } else {
            checkout.pay({ invoice: inv });
        }
    };

    const confirmAmount = (amount) => {
        setAmountOpen(false);
        if (amountFor) checkout.pay({ invoice: amountFor, amount });
    };

    /** "Try again" after a failed or cancelled payment: same invoice, amount asked again if needed. */
    const retryPayment = (st) => {
        checkout.reset();
        const inv = invoices.find((i) => i.id === st?.invoiceId);
        if (inv && canPayOnline(inv, online)) startPay(inv);
    };

    const openDetail = (inv) => {
        setDetail(inv);
        setDetailOpen(true);
    };

    const getPdf = async (key, fn) => {
        setDownloading(key);
        try {
            await fn();
        } catch (err) {
            await toastError(err, 'The file could not be downloaded. Please try again.');
        } finally {
            setDownloading('');
        }
    };

    if (!isPayer) {
        return (
            <div className="space-y-6">
                <PageHeader title="Fees" icon={Wallet} accent="mint" />
                <DishuEmpty title="Fees are for students and parents" message="Switch to a student or parent profile to see fee invoices." />
            </div>
        );
    }

    if (needsChild) {
        return (
            <div className="space-y-6">
                <PageHeader title="Fees" icon={Wallet} accent="mint" />
                <DishuEmpty title="Pick a child first" message="Choose a child from the top bar to see their fees." />
            </div>
        );
    }

    const subtitle = [data?.student?.name && selectedRole === 'PARENT' ? data.student.name : null, data?.school?.name].filter(Boolean).join(' · ');
    const busyId = checkout.busyInvoiceId;

    const payButton = (inv, size = 'sm') =>
        canPayOnline(inv, online) ? (
            <Button size={size} loading={busyId === inv.id} disabled={!!busyId && busyId !== inv.id} onClick={() => startPay(inv)}>
                Pay
            </Button>
        ) : null;

    const invoiceButton = (inv) => (
        <Button
            size="sm"
            variant="ghost"
            leftIcon={<Download size={15} />}
            loading={downloading === `inv:${inv.id}`}
            onClick={() => getPdf(`inv:${inv.id}`, () => downloadInvoicePdf(inv, studentId))}
        >
            Invoice
        </Button>
    );

    return (
        <div className="space-y-8">
            <PageHeader title="Fees" subtitle={subtitle || 'Invoices and payments'} icon={Wallet} accent="mint" />

            {error && (
                <InlineAlert
                    action={
                        <Button size="xs" variant="ghost" onClick={loadInvoices}>
                            Retry
                        </Button>
                    }
                >
                    {error}
                </InlineAlert>
            )}

            {checkout.state.phase === 'error' && (
                <InlineAlert
                    action={
                        <Button size="xs" variant="ghost" onClick={checkout.reset}>
                            Dismiss
                        </Button>
                    }
                >
                    {checkout.state.message}
                </InlineAlert>
            )}

            {loading && !data ? (
                <div className="grid gap-4 md:grid-cols-3">
                    <SkeletonCard lines={2} avatar={false} />
                    <SkeletonCard lines={2} avatar={false} />
                    <SkeletonCard lines={2} avatar={false} />
                </div>
            ) : data ? (
                <>
                    <section className="grid gap-4 md:grid-cols-3">
                        <StatsCard icon={IndianRupee} accent="mint" title="Total outstanding" value={formatPaise(data.totals?.outstandingPaise)} />
                        <StatsCard
                            icon={AlertCircle}
                            accent={data.totals?.overdueCount ? 'berry' : 'mint'}
                            title="Overdue invoices"
                            value={String(data.totals?.overdueCount || 0)}
                        />
                        <Card className="flex flex-col justify-between p-4">
                            <div className="flex items-center gap-3">
                                <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] bg-sky-soft text-sky">
                                    <School size={20} />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[13px] text-muted-ink">Paid directly to</p>
                                    <p className="truncate text-base font-bold text-ink">{data.school?.name || 'Your school'}</p>
                                </div>
                            </div>
                            <div className="mt-3 space-y-1 text-sm">
                                {data.school?.supportPhone && (
                                    <a href={`tel:${String(data.school.supportPhone).replace(/[^\d+]/g, '')}`} className="flex items-center gap-2 text-brand hover:underline">
                                        <Phone size={14} /> {data.school.supportPhone}
                                    </a>
                                )}
                                {data.school?.supportEmail && (
                                    <a href={`mailto:${data.school.supportEmail}`} className="flex items-center gap-2 break-all text-brand hover:underline">
                                        <Mail size={14} /> {data.school.supportEmail}
                                    </a>
                                )}
                            </div>
                        </Card>
                    </section>

                    {!online?.enabled && (
                        <InlineAlert tone="info">Your school takes fees at the office for now. You can still see your invoices and download receipts here.</InlineAlert>
                    )}

                    <Card>
                        <div className="p-5">
                            <div className="flex items-start gap-3">
                                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-mint" aria-hidden="true" />
                                <div className="min-w-0 flex-1 text-sm text-ink-soft">
                                    <p>
                                        Fees go straight to {data.school?.name || 'your school'} through the school&apos;s own
                                        {gatewayName(online) ? ` ${gatewayName(online)}` : ''} payment gateway account. Shiksha Disha does not receive or
                                        hold fee payments, and card or bank details never reach us.
                                    </p>
                                    <Button
                                        variant="link"
                                        className="mt-2 !text-brand"
                                        aria-expanded={policyOpen}
                                        rightIcon={<ChevronDown size={16} className={`transition-transform ${policyOpen ? 'rotate-180' : ''}`} />}
                                        onClick={() => setPolicyOpen((v) => !v)}
                                    >
                                        Refund and cancellation policy
                                    </Button>
                                    {policyOpen && (
                                        <div className="mt-3 space-y-3 rounded-xl bg-surface-alt p-4">
                                            {online?.refundPolicy ? (
                                                <p className="whitespace-pre-line text-ink-soft">{online.refundPolicy}</p>
                                            ) : (
                                                <p className="text-ink-soft">Refunds are decided by your school. Please contact the school office.</p>
                                            )}
                                            <p className="text-muted-ink">
                                                Approved refunds of online payments go back to the original card, UPI or bank account, usually within 5–7 working days. If
                                                money was taken but the payment shows as failed, it is matched automatically within a few minutes, or returned by your bank
                                                within 5–7 working days.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Tabs value={tab} onValueChange={setTab}>
                        <TabsList>
                            <TabsTrigger value="invoices">Invoices</TabsTrigger>
                            <TabsTrigger value="history">Payment history</TabsTrigger>
                        </TabsList>

                        <TabsContent value="invoices">
                            {invoices.length === 0 ? (
                                <DishuEmpty title="No fee invoices yet" message="When the school sends a fee invoice, it will show up here." />
                            ) : (
                                <>
                                    {online?.enabled && (
                                        <p className="mb-4 flex items-start gap-2 text-[13px] text-muted-ink">
                                            <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                                            <span>
                                                <span className="font-semibold text-ink-soft">{payWithLabel(online)}.</span> {gatewayNote(online)}
                                            </span>
                                        </p>
                                    )}
                                    {/* Mobile: cards */}
                                    <ul className="space-y-3 md:hidden">
                                        {invoices.map((inv) => {
                                            const st = invoiceStatus(inv);
                                            return (
                                                <li key={inv.id}>
                                                    <Card className="p-4">
                                                        <button type="button" className="block w-full text-left" onClick={() => openDetail(inv)}>
                                                            <div className="flex items-start justify-between gap-3">
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-base font-bold text-ink">{inv.title}</p>
                                                                    <p className="text-xs text-muted-ink">
                                                                        {inv.invoiceNumber} · Due {formatDate(inv.dueDate)}
                                                                    </p>
                                                                </div>
                                                                <Badge status={st.status} variant={st.variant}>{st.label}</Badge>
                                                            </div>
                                                            <div className="mt-3 flex items-end justify-between text-sm">
                                                                <span className="text-muted-ink">Total {formatPaise(inv.totalPaise)}</span>
                                                                <span className="font-bold text-ink">Balance {formatPaise(inv.outstandingPaise)}</span>
                                                            </div>
                                                        </button>
                                                        <div className="mt-3 flex items-center justify-end gap-2 border-t border-line pt-3">
                                                            {invoiceButton(inv)}
                                                            {payButton(inv)}
                                                        </div>
                                                    </Card>
                                                </li>
                                            );
                                        })}
                                    </ul>

                                    {/* Desktop: table */}
                                    <Card className="hidden md:block">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Invoice</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Due date</TableHead>
                                                    <TableHead className="text-right">Total</TableHead>
                                                    <TableHead className="text-right">Balance</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody className="divide-y divide-line">
                                                {invoices.map((inv) => {
                                                    const st = invoiceStatus(inv);
                                                    return (
                                                        <TableRow key={inv.id}>
                                                            <TableCell className={CELL}>
                                                                <button type="button" className="text-left" onClick={() => openDetail(inv)}>
                                                                    <span className="block font-bold text-ink hover:underline">{inv.title}</span>
                                                                    <span className="block text-xs text-muted-ink">{inv.invoiceNumber}</span>
                                                                </button>
                                                            </TableCell>
                                                            <TableCell className={CELL}>
                                                                <Badge status={st.status} variant={st.variant}>{st.label}</Badge>
                                                            </TableCell>
                                                            <TableCell className={CELL}>{formatDate(inv.dueDate)}</TableCell>
                                                            <TableCell className={`${CELL} text-right`}>{formatPaise(inv.totalPaise)}</TableCell>
                                                            <TableCell className={`${CELL} text-right !font-bold !text-ink`}>{formatPaise(inv.outstandingPaise)}</TableCell>
                                                            <TableCell className={CELL}>
                                                                <div className="flex items-center justify-end gap-2">
                                                                    <Button size="sm" variant="ghost" onClick={() => openDetail(inv)}>
                                                                        View
                                                                    </Button>
                                                                    {invoiceButton(inv)}
                                                                    {payButton(inv)}
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                            </TableBody>
                                        </Table>
                                    </Card>
                                </>
                            )}
                        </TabsContent>

                        <TabsContent value="history">
                            {historyError && (
                                <InlineAlert
                                    className="mb-4"
                                    action={
                                        <Button size="xs" variant="ghost" onClick={loadHistory}>
                                            Retry
                                        </Button>
                                    }
                                >
                                    {historyError}
                                </InlineAlert>
                            )}
                            {historyLoading && history === null ? (
                                <div className="space-y-3">
                                    <SkeletonCard lines={2} avatar={false} />
                                    <SkeletonCard lines={2} avatar={false} />
                                </div>
                            ) : history && history.length === 0 ? (
                                <DishuEmpty title="No payments yet" message="Payments made online or at the school office will show up here." />
                            ) : history ? (
                                <Card>
                                    <ul className="divide-y divide-line">
                                        {history.map((p) => {
                                            const ps = paymentStatus(p);
                                            return (
                                                <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="min-w-0">
                                                        <p className="text-base font-bold text-ink">
                                                            {formatPaise(p.amountPaise)}
                                                            <span className="ml-2 text-sm font-medium text-muted-ink">{paymentMethodLabel(p)}</span>
                                                        </p>
                                                        <p className="truncate text-sm text-ink-soft">{p.invoice ? `${p.invoice.title} · ${p.invoice.invoiceNumber}` : 'Fees'}</p>
                                                        <p className="text-xs text-muted-ink">
                                                            {formatDateTime(p.paidAt)}
                                                            {p.receiptNumber ? ` · Receipt ${p.receiptNumber}` : ''}
                                                            {p.refundedPaise > 0 ? ` · ${formatPaise(p.refundedPaise)} refunded` : ''}
                                                        </p>
                                                        {p.status === 'REVERSED' && p.reversalReason && (
                                                            <p className="text-xs text-muted-ink">Reversed by the school: {p.reversalReason}</p>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge status={ps.status} variant={ps.variant}>{ps.label}</Badge>
                                                        {p.status !== 'REVERSED' && (
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                leftIcon={<Download size={15} />}
                                                                loading={downloading === `rcpt:${p.id}`}
                                                                onClick={() => getPdf(`rcpt:${p.id}`, () => downloadReceiptPdf(p, studentId))}
                                                            >
                                                                Receipt
                                                            </Button>
                                                        )}
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </Card>
                            ) : null}
                        </TabsContent>
                    </Tabs>
                </>
            ) : null}

            <InvoiceDetailDialog
                open={detailOpen}
                onOpenChange={setDetailOpen}
                invoice={detail}
                studentId={studentId}
                online={online}
                onPay={startPay}
                payBusy={!!detail && busyId === detail.id}
                reloadKey={reloadKey}
            />
            <PayAmountDialog open={amountOpen} onOpenChange={setAmountOpen} invoice={amountFor} online={online} onConfirm={confirmAmount} />
            <PaymentStatusDialog checkout={checkout} studentId={studentId} onRetry={retryPayment} />
            <Suspense fallback={null}>
                <CheckoutReturn onReturn={handleReturn} />
            </Suspense>
        </div>
    );
}
