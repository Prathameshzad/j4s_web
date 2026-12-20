'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ArrowLeft,
  Filter,
  Download,
  Eye,
  CreditCard,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import { Button, IconButton, buttonClasses, Card, Badge, Input, UserAvatar } from '@/component/ui/CustomUI';

const StudentFeesPage = () => {
  const { token } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setStudents([
      { 
        id: '1', 
        name: 'Rahul Sharma', 
        rollNo: '101', 
        class: '10th Standard',
        total: 45000,
        paid: 30000,
        pending: 15000,
        status: 'PARTIAL'
      },
      { 
        id: '2', 
        name: 'Priya Patel', 
        rollNo: '102', 
        class: '10th Standard',
        total: 45000,
        paid: 45000,
        pending: 0,
        status: 'PAID'
      },
      { 
        id: '3', 
        name: 'Amit Kumar', 
        rollNo: '201', 
        class: '9th Standard',
        total: 35000,
        paid: 0,
        pending: 35000,
        status: 'PENDING'
      }
    ]);
    setLoading(false);
  }, []);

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
              Student fees registry
            </h1>
            <p className="text-sm text-muted-ink mt-0.5">Institutional balance management</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <IconButton label="Download" variant="outline" size="lg" shape="rounded" icon={<Download size={18} />} />
            <Button leftIcon={<Filter size={18} />}>
                Filter registry
            </Button>
        </div>
      </div>

      {/* Main List */}
      <Card>
        <div className="p-5 border-b border-line flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              size="sm"
              variant="filled"
              shape="pill"
              leftIcon={<Search />}
              placeholder="Search by name or roll number..."
              aria-label="Search by name or roll number"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-alt text-xs font-bold text-muted-ink border-b border-line">
                <th className="py-4 px-6">Student detail</th>
                <th className="py-4 px-6">Class node</th>
                <th className="py-4 px-6">Total liability</th>
                <th className="py-4 px-6">Verified paid</th>
                <th className="py-4 px-6">Outstanding</th>
                <th className="py-4 px-6 text-right">Operations</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => (
                <motion.tr 
                  key={student.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group border-b border-line last:border-0 hover:bg-surface-alt transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={student.name} size={40} />
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-ink">{student.name}</span>
                        <span className="text-xs text-muted-ink">ID: {student.rollNo}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <Badge variant="neutral">
                        {student.class}
                    </Badge>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-ink">₹{student.total.toLocaleString()}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-mint">₹{student.paid.toLocaleString()}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${student.pending > 0 ? 'text-danger' : 'text-mint'}`}>
                        ₹{student.pending.toLocaleString()}
                      </span>
                      {student.pending === 0 && <CheckCircle2 size={14} className="text-mint" />}
                      {student.pending > student.total * 0.5 && <AlertCircle size={14} className="text-danger" />}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <IconButton label="View fee details" size="sm" icon={<Eye size={16} />} />
                      <Button size="sm" leftIcon={<CreditCard size={14} />}>
                        Pay
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default StudentFeesPage;
