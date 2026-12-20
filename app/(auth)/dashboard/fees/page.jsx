'use client';

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Users,
  FileText,
  Plus,
  PieChart,
  ChevronRight,
  Receipt,
  Download,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/app/context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, CardDescription } from '@/component/ui/CustomUI';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/component/ui/Table/BaseTable';
import { DishuEmpty } from '@/components/Dishu';

const FeesDashboard = () => {
  const { token, selectedProfile } = useAuth();
  const [stats, setStats] = useState({
    totalCollected: 0,
    totalPending: 0,
    activeStudents: 0,
    recentPayments: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for initial UI - would fetch from backend normally
    setStats({
      totalCollected: 1254000,
      totalPending: 450000,
      activeStudents: 1200,
      recentPayments: [
        { id: 1, student: 'Rahul Sharma', amount: 15000, date: '2024-05-15', mode: 'UPI', status: 'SUCCESS' },
        { id: 2, student: 'Priya Patel', amount: 12000, date: '2024-05-14', mode: 'CASH', status: 'SUCCESS' },
        { id: 3, student: 'Amit Kumar', amount: 25000, date: '2024-05-14', mode: 'CARD', status: 'SUCCESS' },
        { id: 4, student: 'Sneha Singh', amount: 8000, date: '2024-05-13', mode: 'UPI', status: 'SUCCESS' },
      ]
    });
    setLoading(false);
  }, [token, selectedProfile]);

  const statsConfig = [
    {
      title: 'Total revenue',
      value: `₹${stats.totalCollected.toLocaleString()}`,
      change: '+12.5%',
      isPositive: true,
      icon: DollarSign,
      color: 'bg-mint-soft text-mint',
      href: '/dashboard/fees/payments'
    },
    {
      title: 'Pending receivables',
      value: `₹${stats.totalPending.toLocaleString()}`,
      change: '-5.2%',
      isPositive: false,
      icon: FileText,
      color: 'bg-berry-soft text-berry',
      href: '/dashboard/fees/students'
    },
    {
      title: 'Active assignments',
      value: stats.activeStudents.toString(),
      change: '+48 students',
      isPositive: true,
      icon: Users,
      color: 'bg-sky-soft text-sky',
      href: '/dashboard/fees/structures'
    },
    {
      title: 'Avg. transaction',
      value: '₹14,200',
      change: '+2.1%',
      isPositive: true,
      icon: TrendingUp,
      color: 'bg-sun-soft text-sun',
      href: '/dashboard/fees/payments'
    }
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-mint-soft flex items-center justify-center text-mint">
            <DollarSign size={22} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Financial management</h1>
            <p className="text-sm text-muted-ink mt-0.5">Institutional revenue and collections</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download size={16} className="text-muted-ink" />
            Export audit
          </Button>
          <Button>
            <Plus size={16} />
            Record payment
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {statsConfig.map((card, idx) => (
          <Card key={idx} className="hover:border-line-strong">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-5">
                <div className={`w-11 h-11 rounded-xl ${card.color} flex items-center justify-center`}>
                  <card.icon size={20} />
                </div>
                <Badge variant={card.isPositive ? 'success' : 'error'}>
                  {card.change}
                </Badge>
              </div>
              <p className="text-sm font-medium text-muted-ink mb-1">{card.title}</p>
              <h2 className="text-3xl font-bold text-ink tracking-tight">{card.value}</h2>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Module Navigation */}
        <div className="xl:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial modules</CardTitle>
              <CardDescription>Core system architecture</CardDescription>
            </CardHeader>
            <CardContent className="p-2 pt-0 space-y-1">
              {[
                { title: 'Fee heads', icon: PieChart, desc: 'Revenue category mapping', href: '/dashboard/fees/heads' },
                { title: 'Fee structures', icon: FileText, desc: 'Academic billing templates', href: '/dashboard/fees/structures' },
                { title: 'Student registry', icon: Users, desc: 'Individual payment tracking', href: '/dashboard/fees/students' }
              ].map((item, idx) => (
                <Link key={idx} href={item.href} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-alt group transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-muted-ink group-hover:bg-mint-soft group-hover:text-brand transition-colors">
                      <item.icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink">{item.title}</p>
                      <p className="text-xs text-muted-ink mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-faint group-hover:text-brand transition-colors" />
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Compliance & Security */}
          <Card>
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-xl bg-mint-soft flex items-center justify-center text-mint mb-4">
                <ShieldCheck size={20} />
              </div>
              <h3 className="text-base font-bold text-ink mb-1">Data integrity</h3>
              <p className="text-sm text-muted-ink leading-relaxed mb-5">
                All financial records are encrypted and stored in an immutable ledger. Audit trails are maintained for every system modification.
              </p>
              <Button variant="outline" className="w-full">
                Generate security audit
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Ledger Activity */}
        <div className="xl:col-span-8">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Transaction ledger</CardTitle>
                <CardDescription>Live payment monitoring</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-brand hover:text-brand-deep">
                View all activity
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="w-full border-separate border-spacing-0">
                  <TableHeader>
                    <TableRow className="bg-surface-alt">
                      <TableHead className="px-6 py-3 text-xs font-bold text-muted-ink border-b border-line">Payer identity</TableHead>
                      <TableHead className="px-6 py-3 text-xs font-bold text-muted-ink border-b border-line">Quantum</TableHead>
                      <TableHead className="px-6 py-3 text-xs font-bold text-muted-ink border-b border-line">Timestamp</TableHead>
                      <TableHead className="px-6 py-3 text-xs font-bold text-muted-ink border-b border-line">Gateway</TableHead>
                      <TableHead className="px-6 py-3 text-xs font-bold text-muted-ink border-b border-line text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentPayments.map((p) => (
                      <TableRow key={p.id} className="hover:bg-surface-alt transition-colors border-b border-line last:border-0">
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-mint-soft flex items-center justify-center font-bold text-brand-text text-xs">
                              {p.student.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-ink text-sm">{p.student}</p>
                              <p className="text-xs text-muted-ink mt-0.5">Verified</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <span className="font-bold text-ink text-sm">₹{p.amount.toLocaleString()}</span>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <span className="text-sm text-muted-ink">
                            {p.date}
                          </span>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge variant="info">{p.mode}</Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-brand-soft hover:text-brand text-faint">
                            <Receipt size={16} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {stats.recentPayments.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <DishuEmpty size={72} title="No payments yet" message="Recent fee payments will show up here." />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FeesDashboard;
