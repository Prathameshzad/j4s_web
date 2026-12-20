'use client';

import React from 'react';
import { Printer, Download, Share2 } from 'lucide-react';
import { Button } from '@/component/ui/CustomUI';

const FeeReceipt = ({ data }) => {
  if (!data) return null;

  return (
    <div className="bg-white p-8 sm:p-12 rounded-2xl max-w-2xl mx-auto border border-line-strong text-ink">
      {/* Receipt Header */}
      <div className="flex justify-between items-start border-b-2 border-brand pb-8 mb-8">
        <div>
          <div className="flex h-16 w-16 items-center justify-center mb-4">
            <img src="/justlogo.png" alt="Icon" className="h-full w-full object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-ink">Shiksha Disha</h2>
          <p className="text-xs font-medium text-muted-ink">Educational excellence</p>
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-bold text-ink">Receipt</h1>
          <p className="text-sm font-bold text-ink-soft">#{data.id}</p>
          <div className="mt-4 text-xs font-medium text-muted-ink">
            Date: {data.date}<br />
            Mode: {data.mode}
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div>
          <h4 className="text-[13px] font-bold text-muted-ink mb-2">Student details</h4>
          <p className="font-bold text-lg">{data.student}</p>
          <p className="text-sm text-muted-ink font-medium">Class: {data.class || 'N/A'}</p>
          <p className="text-sm text-muted-ink font-medium">Roll No: {data.rollNo || 'N/A'}</p>
        </div>
        <div className="text-right">
          <h4 className="text-[13px] font-bold text-muted-ink mb-2">Payment info</h4>
          <p className="text-sm font-bold text-ink-soft">Ref: {data.ref}</p>
          <p className="text-sm text-muted-ink font-medium">Recorded by: {data.recordedBy}</p>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-10">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-line-strong">
              <th className="py-3 text-xs font-bold text-muted-ink">Description</th>
              <th className="py-3 text-right text-xs font-bold text-muted-ink">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <tr className="font-bold">
              <td className="py-5 text-ink-soft">Academic fees payment</td>
              <td className="py-5 text-right text-ink">₹{data.amount.toLocaleString()}</td>
            </tr>
            {/* Breakdowns could go here if available */}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-col items-end gap-2 mb-12">
        <div className="flex items-center gap-12 text-sm font-medium text-muted-ink">
          <span>Subtotal</span>
          <span>₹{data.amount.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-12 text-2xl font-bold text-ink pt-4 border-t border-line-strong w-full justify-end">
          <span className="text-sm text-ink-soft">Total paid</span>
          <span>₹{data.amount.toLocaleString()}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center pt-8 border-t border-dashed border-line-strong">
        <p className="text-xs font-medium text-muted-ink mb-4">This is a computer generated receipt</p>
        <div className="flex items-center justify-center gap-6 no-print">
          <Button variant="link" size="xs" className="!text-brand hover:!text-brand-deep" leftIcon={<Printer size={14} />}>
            Print
          </Button>
          <Button variant="link" size="xs" className="!text-brand hover:!text-brand-deep" leftIcon={<Download size={14} />}>
            Download
          </Button>
          <Button variant="link" size="xs" className="!text-brand hover:!text-brand-deep" leftIcon={<Share2 size={14} />}>
            Share
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FeeReceipt;
