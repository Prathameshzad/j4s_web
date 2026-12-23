'use client';

import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import {
    Button, Dialog, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter,
    RadioGroup, Field, Input,
} from '@/component/ui/CustomUI';
import { formatPaise, gatewayNote, rupeeStringToPaise, paiseToRupeeString, RUPEE_RE } from './paymentsApi';

/**
 * "How much do you want to pay?" — only used when the school allows part payments.
 * The typed amount is sent as the string the payer typed; the server checks the limits again.
 */
export function PayAmountDialog({ open, onOpenChange, invoice, online, onConfirm }) {
    const [choice, setChoice] = useState('full');
    const [amount, setAmount] = useState('');
    const [touched, setTouched] = useState(false);

    // Start fresh whenever another invoice is opened.
    const [forInvoice, setForInvoice] = useState(invoice?.id);
    if (invoice?.id !== forInvoice) {
        setForInvoice(invoice?.id);
        setChoice('full');
        setAmount('');
        setTouched(false);
    }

    if (!invoice) return null;

    const balance = Number(invoice.outstandingPaise) || 0;
    const min = Math.max(100, Number(online?.minPartialAmountPaise) || 0);
    const partAllowed = !!online?.allowPartialPayments && balance > min;

    const trimmed = amount.trim();
    const paise = rupeeStringToPaise(trimmed);
    let error = '';
    if (choice === 'other') {
        if (!trimmed) error = 'Enter an amount.';
        else if (!RUPEE_RE.test(trimmed) || paise === null) error = 'Enter an amount like 1500 or 1500.50.';
        else if (paise > balance) error = `You can pay at most ${formatPaise(balance)}.`;
        else if (paise < min) error = `The smallest part payment is ${formatPaise(min)}.`;
    }

    const submit = (e) => {
        e.preventDefault();
        setTouched(true);
        if (error) return;
        // Paying exactly the balance is the same as "Full balance".
        onConfirm(choice === 'other' && paise !== balance ? trimmed : undefined);
    };

    const payLabel = choice === 'other' && paise && !error ? formatPaise(paise) : formatPaise(balance);

    return (
        <Dialog open={open} onOpenChange={onOpenChange} size="sm">
            <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" noValidate>
                <DialogHeader>
                    <DialogTitle>Pay fees</DialogTitle>
                    <DialogDescription>
                        {invoice.title} · {invoice.invoiceNumber}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="space-y-5">
                    <RadioGroup
                        aria-label="Amount to pay"
                        direction="column"
                        value={choice}
                        onValueChange={setChoice}
                        options={[
                            { value: 'full', label: 'Full balance', description: formatPaise(balance) },
                            {
                                value: 'other',
                                label: 'Another amount',
                                description: partAllowed ? `Between ${formatPaise(min)} and ${formatPaise(balance)}` : 'Not available for this invoice',
                                disabled: !partAllowed,
                            },
                        ]}
                    />
                    {choice === 'other' && (
                        <Field label="Amount (₹)" error={touched ? error : ''} hint={`For example ${paiseToRupeeString(min)}`}>
                            <Input
                                inputMode="decimal"
                                autoComplete="off"
                                data-autofocus
                                value={amount}
                                maxLength={12}
                                placeholder="0.00"
                                onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                                onBlur={() => setTouched(true)}
                            />
                        </Field>
                    )}
                    <p className="flex items-start gap-2 text-[13px] text-muted-ink">
                        <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                        {gatewayNote(online)} You pay your school directly; card and bank details never reach Shiksha Disha.
                    </p>
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={touched && !!error}>
                        Pay {payLabel}
                    </Button>
                </DialogFooter>
            </form>
        </Dialog>
    );
}

export default PayAmountDialog;
