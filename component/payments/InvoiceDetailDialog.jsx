'use client';

import React, { useEffect, useState } from 'react';
import { Download, Lock, Receipt } from 'lucide-react';
import {
    Badge, Button, Dialog, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, IconTile, Skeleton,
} from '@/component/ui/CustomUI';
import axiosClient from '@/lib/axiosClient';
import {
    canPayOnline, downloadInvoicePdf, downloadReceiptPdf, errorMessage, formatDate, formatDateTime, formatPaise, gatewayNote,
    invoiceStatus, payWithLabel, paymentMethodLabel, paymentStatus, studentParams, toastError,
} from './paymentsApi';
import { InlineAlert } from './InlineAlert';

const Row = ({ label, value, strong = false }) => (
    <div className="flex items-center justify-between gap-4 py-1.5 text-sm">
        <span className={strong ? 'font-bold text-ink' : 'text-muted-ink'}>{label}</span>
        <span className={strong ? 'font-bold text-ink' : 'font-medium text-ink-soft'}>{value}</span>
    </div>
);

/**
 * Side sheet with one invoice: items, totals, payments with receipts, and Pay.
 * Always reloads the invoice from the server when opened, so the balance is current.
 */
export function InvoiceDetailDialog({ open, onOpenChange, invoice: initial, studentId, online, onPay, payBusy, reloadKey }) {
    const [invoice, setInvoice] = useState(initial);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [downloading, setDownloading] = useState('');

    const id = initial?.id;

    // Show the list's copy straight away when another invoice is opened.
    const [shownId, setShownId] = useState(id);
    if (id !== shownId) {
        setShownId(id);
        setInvoice(initial);
        setError('');
    }

    useEffect(() => {
        if (!open || !id) return undefined;
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            try {
                const res = await axiosClient.get(`/payments/invoices/${encodeURIComponent(id)}`, { params: studentParams(studentId) });
                if (!cancelled) {
                    setInvoice(res.data?.data || null);
                    setError('');
                }
            } catch (err) {
                const msg = await errorMessage(err, 'This invoice could not be loaded.');
                if (!cancelled) setError(msg);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [open, id, studentId, reloadKey]);

    if (!invoice) return null;

    const st = invoiceStatus(invoice);
    const payable = canPayOnline(invoice, online);
    const payments = invoice.payments || [];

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

    return (
        <Dialog open={open} onOpenChange={onOpenChange} variant="sheet" size="md">
            <DialogHeader icon={<IconTile icon={Receipt} accent="mint" />}>
                <DialogTitle>{invoice.title}</DialogTitle>
                <DialogDescription>
                    {invoice.invoiceNumber}
                    {invoice.academicYear ? ` · ${invoice.academicYear}` : ''}
                </DialogDescription>
            </DialogHeader>

            <DialogBody className="space-y-6">
                {error && <InlineAlert>{error}</InlineAlert>}

                <div className="flex flex-wrap items-center gap-2">
                    <Badge status={st.status} variant={st.variant}>{st.label}</Badge>
                    <span className="text-sm text-muted-ink">Issued {formatDate(invoice.issueDate)}</span>
                    {invoice.dueDate && <span className="text-sm text-muted-ink">· Due {formatDate(invoice.dueDate)}</span>}
                </div>

                {invoice.status === 'CANCELLED' && (
                    <InlineAlert tone="info">
                        This invoice was cancelled by the school{invoice.cancelReason ? `: ${invoice.cancelReason}` : '.'}
                    </InlineAlert>
                )}

                <section>
                    <h3 className="mb-2 text-base font-bold text-ink">Fee items</h3>
                    <div className="rounded-2xl border border-line-strong px-4 py-2">
                        {loading && !(invoice.items || []).length ? (
                            <div className="space-y-2 py-2">
                                <Skeleton className="h-4 w-2/3" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        ) : (
                            (invoice.items || []).map((it) => <Row key={it.id} label={it.name} value={formatPaise(it.amountPaise)} />)
                        )}
                        <div className="my-1 border-t border-line" />
                        <Row label="Subtotal" value={formatPaise(invoice.subtotalPaise)} />
                        {invoice.discountPaise > 0 && <Row label="Discount" value={`− ${formatPaise(invoice.discountPaise)}`} />}
                        <Row label="Total" value={formatPaise(invoice.totalPaise)} strong />
                        <Row label="Paid" value={formatPaise(invoice.paidPaise)} />
                        {invoice.refundedPaise > 0 && <Row label="Refunded" value={formatPaise(invoice.refundedPaise)} />}
                        <Row label="Balance" value={formatPaise(invoice.outstandingPaise)} strong />
                        {invoice.overpaidPaise > 0 && (
                            <p className="pb-1 text-[13px] text-muted-ink">
                                {formatPaise(invoice.overpaidPaise)} more than the total was paid. Please contact the school office for a refund.
                            </p>
                        )}
                    </div>
                    {invoice.notes && <p className="mt-2 text-sm text-muted-ink">{invoice.notes}</p>}
                </section>

                <section>
                    <h3 className="mb-2 text-base font-bold text-ink">Payments</h3>
                    {payments.length === 0 ? (
                        <p className="text-sm text-muted-ink">No payments on this invoice yet.</p>
                    ) : (
                        <ul className="divide-y divide-line rounded-2xl border border-line-strong">
                            {payments.map((p) => {
                                const ps = paymentStatus(p);
                                return (
                                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-ink">
                                                {formatPaise(p.amountPaise)} <span className="font-medium text-muted-ink">· {paymentMethodLabel(p)}</span>
                                            </p>
                                            <p className="text-xs text-muted-ink">
                                                {formatDateTime(p.paidAt)}
                                                {p.receiptNumber ? ` · ${p.receiptNumber}` : ''}
                                                {p.refundedPaise > 0 ? ` · ${formatPaise(p.refundedPaise)} refunded` : ''}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge status={ps.status} variant={ps.variant}>{ps.label}</Badge>
                                            {p.status !== 'REVERSED' && (
                                                <Button
                                                    size="xs"
                                                    variant="ghost"
                                                    leftIcon={<Download size={14} />}
                                                    loading={downloading === p.id}
                                                    onClick={() => getPdf(p.id, () => downloadReceiptPdf(p, studentId))}
                                                >
                                                    Receipt
                                                </Button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
                {payable && (
                    <p className="mt-5 flex items-start gap-2 text-[13px] text-muted-ink">
                        <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                        <span>
                            <span className="font-semibold text-ink-soft">{payWithLabel(online)}.</span> {gatewayNote(online)}
                        </span>
                    </p>
                )}
            </DialogBody>

            <DialogFooter>
                <Button
                    variant="outline"
                    leftIcon={<Download size={16} />}
                    loading={downloading === 'invoice'}
                    onClick={() => getPdf('invoice', () => downloadInvoicePdf(invoice, studentId))}
                >
                    Download invoice
                </Button>
                {payable && (
                    <Button loading={payBusy} onClick={() => onPay(invoice)}>
                        Pay {formatPaise(invoice.outstandingPaise)}
                    </Button>
                )}
            </DialogFooter>
        </Dialog>
    );
}

export default InvoiceDetailDialog;
