'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  ArrowLeft,
  CreditCard,
  Printer,
  ChevronDown,
  Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuth } from '../../../../context/AuthContext';
import {
  Button,
  IconButton,
  buttonClasses,
  Card,
  Badge,
  Input,
  Textarea,
  Field,
  Select,
  IconTile,
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
} from '@/component/ui/CustomUI';

const STUDENT_OPTIONS = [
  { value: 'Rahul Sharma (101)', label: 'Rahul Sharma (101)' },
  { value: 'Priya Patel (102)', label: 'Priya Patel (102)' },
];

const MODE_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Debit/Credit Card' },
  { value: 'NETBANKING', label: 'Net Banking' },
  { value: 'CHEQUE', label: 'Cheque' },
];

const PaymentsPage = () => {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [showPayModal, setShowPayModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [payStudent, setPayStudent] = useState('');
  const [payMode, setPayMode] = useState('CASH');

  useEffect(() => {
    // Mock data
    setPayments([
      { id: 'PAY-1001', student: 'Rahul Sharma', amount: 15000, date: '2024-05-15', mode: 'UPI', ref: 'UPI99228833', recordedBy: 'Admin' },
      { id: 'PAY-1002', student: 'Priya Patel', amount: 45000, date: '2024-05-14', mode: 'CASH', ref: '-', recordedBy: 'Admin' },
      { id: 'PAY-1003', student: 'Amit Kumar', amount: 12000, date: '2024-05-12', mode: 'BANK_TRANSFER', ref: 'TXN882299', recordedBy: 'Staff_2' },
    ]);
    setLoading(false);
  }, []);

  const handlePrintReceipt = (payment) => {
    toast(`Generating receipt for ${payment.id}...`);
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/fees" aria-label="Back to fees" title="Back to fees" className={buttonClasses({ variant: 'outline', size: 'icon' })}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              Payment ledger
            </h1>
            <p className="text-sm text-muted-ink mt-0.5">Institutional transaction history</p>
          </div>
        </div>
        <Button onClick={() => setShowPayModal(true)} leftIcon={<Plus size={18} />}>
          Record payment
        </Button>
      </div>

      {/* List */}
      <Card>
        <div className="p-5 border-b border-line flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              size="sm"
              variant="filled"
              shape="pill"
              leftIcon={<Search />}
              placeholder="Search by transaction ID or student..."
              aria-label="Search by transaction ID or student"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" rightIcon={<ChevronDown size={14} className="text-muted-ink" />}>
                This month
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-alt text-xs font-bold text-muted-ink border-b border-line">
                <th className="py-3 px-6">Transaction ID</th>
                <th className="py-3 px-6">Student entity</th>
                <th className="py-3 px-6">Quantum</th>
                <th className="py-3 px-6">Protocol</th>
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6 text-right">Receipting</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p, idx) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group border-b border-line last:border-0 hover:bg-surface-alt transition-colors"
                >
                  <td className="py-4 px-6">
                    <span className="font-mono text-xs font-bold text-brand-deep">{p.id}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-ink">{p.student}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-ink">₹{p.amount.toLocaleString()}</span>
                  </td>
                  <td className="py-4 px-6">
                    <Badge variant="neutral">
                      {p.mode}
                    </Badge>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-muted-ink">
                        <Calendar size={14} className="text-faint" />
                        <span className="text-sm">{p.date}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Button
                      onClick={() => handlePrintReceipt(p)}
                      variant="outline"
                      size="sm"
                      leftIcon={<Printer size={14} />}
                    >
                      Print receipt
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Payment Modal */}
      <Dialog open={showPayModal} onOpenChange={setShowPayModal} size="md">
        <DialogHeader icon={<IconTile icon={CreditCard} accent="mint" />}>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>Transaction node input</DialogDescription>
        </DialogHeader>

        <DialogBody className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Student entry">
              <Select
                value={payStudent}
                onValueChange={setPayStudent}
                placeholder="Select Student..."
                options={STUDENT_OPTIONS}
              />
            </Field>
            <Field label="Quantum (₹)">
              <Input type="number" placeholder="0.00" />
            </Field>
            <Field label="Protocol mode">
              <Select
                value={payMode}
                onValueChange={setPayMode}
                options={MODE_OPTIONS}
              />
            </Field>
            <Field label="Reference ID">
              <Input type="text" placeholder="TXN-XXXX" />
            </Field>
          </div>

          <Field label="Internal remarks">
            <Textarea rows={3} className="resize-none" placeholder="Add optional context..." />
          </Field>

          <div className="flex items-center gap-3 pt-2">
            <Button size="lg" className="flex-1">
              Commit transaction
            </Button>
            <IconButton label="Print receipt" variant="outline" size="lg" shape="rounded" icon={<Printer size={20} />} />
          </div>
        </DialogBody>
      </Dialog>
    </div>
  );
};

export default PaymentsPage;
