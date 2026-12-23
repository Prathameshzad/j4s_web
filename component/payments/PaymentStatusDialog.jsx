'use client';

import React, { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import {
    Button, Dialog, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, Spinner,
} from '@/component/ui/CustomUI';
import Dishu from '@/components/Dishu';
import { formatPaise, downloadReceiptPdf, toastError } from './paymentsApi';

const SHOWN = ['confirming', 'success', 'pending', 'failed', 'cancelled'];

/**
 * Result of a checkout after the gateway sends the payer back:
 * confirming → paid / still confirming / not completed / cancelled.
 * onRetry starts a new payment for the same invoice (the page decides the amount again).
 */
export function PaymentStatusDialog({ checkout, studentId, onRetry }) {
    const { state, reset, checkAgain } = checkout;
    const [downloading, setDownloading] = useState(false);
    const open = SHOWN.includes(state.phase);
    const confirming = state.phase === 'confirming';

    const download = async () => {
        if (!state.paymentId) return;
        setDownloading(true);
        try {
            await downloadReceiptPdf({ id: state.paymentId, receiptNumber: state.receiptNumber }, state.studentId ?? studentId);
        } catch (err) {
            await toastError(err, 'The receipt could not be downloaded. Please try again.');
        } finally {
            setDownloading(false);
        }
    };

    const close = (v) => {
        if (!v && !confirming) reset();
    };

    return (
        <Dialog open={open} onOpenChange={close} size="sm" dismissible={!confirming} showClose={!confirming}>
            {confirming && (
                <DialogBody className="flex flex-col items-center gap-4 pt-10 text-center">
                    <Spinner size="lg" />
                    <div>
                        <DialogTitle>Confirming your payment</DialogTitle>
                        <DialogDescription className="mt-1">We are checking with your bank. Please keep this page open; this can take up to 30 seconds.</DialogDescription>
                    </div>
                </DialogBody>
            )}

            {state.phase === 'success' && (
                <>
                    <DialogBody className="flex flex-col items-center pt-8 text-center">
                        <Dishu mood="cheer" size={110} />
                        <DialogTitle className="mt-2">Payment successful</DialogTitle>
                        <DialogDescription className="mt-1">
                            {formatPaise(state.amountPaise)} paid to your school for {state.invoiceTitle || 'fees'}.
                        </DialogDescription>
                        {state.receiptNumber && (
                            <p className="mt-3 text-sm text-ink-soft">
                                Receipt number <span className="font-bold text-ink">{state.receiptNumber}</span>
                            </p>
                        )}
                    </DialogBody>
                    <DialogFooter>
                        {state.paymentId && (
                            <Button variant="outline" leftIcon={<Download size={16} />} loading={downloading} onClick={download}>
                                Download receipt
                            </Button>
                        )}
                        <Button onClick={reset}>Done</Button>
                    </DialogFooter>
                </>
            )}

            {state.phase === 'pending' && (
                <>
                    <DialogHeader>
                        <DialogTitle>Payment is being confirmed</DialogTitle>
                        <DialogDescription>{state.message}</DialogDescription>
                    </DialogHeader>
                    <DialogBody>
                        <p className="text-sm text-muted-ink">
                            Please don&apos;t pay again yet. Your invoice updates on its own once the bank confirms.
                        </p>
                    </DialogBody>
                    <DialogFooter>
                        <Button variant="outline" onClick={reset}>Close</Button>
                        <Button leftIcon={<RefreshCw size={16} />} onClick={checkAgain}>Check again</Button>
                    </DialogFooter>
                </>
            )}

            {state.phase === 'failed' && (
                <>
                    <DialogHeader>
                        <DialogTitle>Payment not completed</DialogTitle>
                        <DialogDescription>{state.message}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={reset}>Close</Button>
                        <Button onClick={() => onRetry?.(state)}>Try again</Button>
                    </DialogFooter>
                </>
            )}

            {state.phase === 'cancelled' && (
                <>
                    <DialogHeader>
                        <DialogTitle>Payment cancelled</DialogTitle>
                        <DialogDescription>{state.message}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={reset}>Close</Button>
                        <Button onClick={() => onRetry?.(state)}>Try again</Button>
                    </DialogFooter>
                </>
            )}
        </Dialog>
    );
}

export default PaymentStatusDialog;
