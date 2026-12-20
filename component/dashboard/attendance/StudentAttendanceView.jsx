'use client';

import React, { useState, useMemo } from 'react';
import {
    Calendar,
    CheckCircle2,
    XCircle,
    Clock,
    BookOpen,
    TrendingUp,
    Download,
    ChevronLeft,
    ChevronRight,
    LayoutDashboard,
    ChevronFirst,
    ChevronLast,
    UserCircle2,
    Zap,
    LayoutGrid,
    CalendarDays
} from 'lucide-react';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/component/ui/CustomUI"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/component/ui/Table/BaseTable';
import { motion, AnimatePresence } from 'framer-motion';
import { DishuEmpty } from '@/components/Dishu';

const StudentAttendanceView = ({ report: incomingReport = [], stats: backendStats, loading }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // Auto-resolve report and stats based on incoming data structure
    // Sometimes the parent passes the whole object, sometimes just the array
    const { report, stats: derivedStats } = useMemo(() => {
        let r = Array.isArray(incomingReport) ? incomingReport : [];
        let s = backendStats;

        // If incomingReport is actually the whole object { report, stats }
        if (!Array.isArray(incomingReport) && incomingReport?.report) {
            r = incomingReport.report;
            s = incomingReport.stats;
        }

        return { report: r, stats: s };
    }, [incomingReport, backendStats]);

    // Ensure safeReport is always an array
    const safeReport = Array.isArray(report) ? report : [];

    // Use backend stats if provided, otherwise fallback to local calculation
    const stats = useMemo(() => {
        if (derivedStats && typeof derivedStats.total === 'number' && derivedStats.total > 0) {
            return derivedStats;
        }

        if (safeReport.length === 0) {
            return { total: 0, present: 0, late: 0, absent: 0, percentage: 0 };
        }

        const total = safeReport.length;
        const present = safeReport.filter(r => r.status === 'PRESENT').length;
        const late = safeReport.filter(r => r.status === 'LATE').length;
        const absent = safeReport.filter(r => r.status === 'ABSENT').length;
        const percentage = Math.round((present / total) * 100);

        return { total, present, late, absent, percentage };
    }, [safeReport, backendStats]);

    // Calendar logic
    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const days = [];
        for (let i = 0; i < firstDay; i++) days.push({ type: 'empty' });

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const attendance = report.find(r => {
                const rDate = new Date(r.date).toISOString().split('T')[0];
                return rDate === dateStr;
            });
            days.push({
                day: d,
                type: 'day',
                status: attendance?.status || null,
                date: dateStr
            });
        }
        return days;
    }, [currentMonth, safeReport]);

    // Pagination logic
    const totalPages = Math.ceil(safeReport.length / itemsPerPage);
    const paginatedReport = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return safeReport.slice(start, start + itemsPerPage);
    }, [safeReport, currentPage]);

    const changeMonth = (offset) => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
    };

    const statusPill = (status) => (
        status === 'PRESENT' ? 'bg-mint-soft text-mint' :
        status === 'ABSENT' ? 'bg-berry-soft text-berry-text' :
        'bg-sun-soft text-sun'
    );
    const statusDot = (status) => (
        status === 'PRESENT' ? 'bg-mint' :
        status === 'ABSENT' ? 'bg-berry' :
        'bg-sun'
    );
    const formatStatus = (status) => {
        const str = String(status || '').replace(/_/g, ' ').toLowerCase();
        return str.charAt(0).toUpperCase() + str.slice(1);
    };

    return (
        <div className="space-y-6 sm:space-y-8 max-w-full mx-auto pb-10 px-4 sm:px-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-berry-soft flex items-center justify-center text-berry shrink-0">
                        <LayoutDashboard size={22} />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Attendance summary</h1>
                        <p className="text-sm text-muted-ink mt-0.5">Your attendance at a glance</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline">
                        <Download size={16} /> Export PDF
                    </Button>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative overflow-hidden rounded-2xl bg-brand p-6">
                    <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/10" />
                    <div className="pointer-events-none absolute right-16 -bottom-16 h-32 w-32 rounded-full bg-brand-deep/30" />
                    <div className="relative">
                        <p className="text-sm font-medium text-white/85 mb-2 flex items-center gap-2">
                            <Zap size={14} />
                            Overall attendance
                        </p>
                        <h2 className="text-5xl font-bold text-white">
                            {stats.percentage}<span className="text-2xl ml-1 text-white/70">%</span>
                        </h2>
                        
                        <div className="mt-5 space-y-2">
                            <div className="flex justify-between items-end">
                                <span className="text-xs font-medium text-white/80">Target: 75%</span>
                                <span className="text-xs font-bold text-white">{stats.percentage}%</span>
                            </div>
                            <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stats.percentage}%` }}
                                    className="bg-white h-full rounded-full"
                                    transition={{ duration: 1.5, ease: "circOut" }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {[
                    { label: 'Present', value: stats.present, icon: CheckCircle2, color: 'text-mint', bg: 'bg-mint-soft' },
                    { label: 'Absent', value: stats.absent, icon: XCircle, color: 'text-berry', bg: 'bg-berry-soft' },
                    { label: 'Late', value: stats.late, icon: Clock, color: 'text-sun', bg: 'bg-sun-soft' }
                ].map((stat, idx) => (
                    <Card key={idx}>
                        <CardContent className="p-5 flex items-center gap-4">
                            <div className={`h-12 w-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                                <stat.icon size={24} />
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-medium text-muted-ink mb-1">{stat.label}</p>
                                <h2 className="text-3xl font-bold text-ink leading-none flex items-baseline gap-1.5">
                                    {stat.value}
                                    <span className="text-xs text-muted-ink font-medium">days</span>
                                </h2>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Attendance Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Monthly Calendar */}
                <Card className="lg:col-span-1">
                    <CardHeader className="p-5 border-b border-line">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Monthly calendar</CardTitle>
                                <CardDescription>Day-wise status</CardDescription>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" onClick={() => changeMonth(-1)} className="h-8 w-8 rounded-lg"><ChevronLeft size={16} /></Button>
                                <span className="text-sm font-bold text-ink w-24 text-center">
                                    {currentMonth.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                </span>
                                <Button variant="ghost" size="icon" onClick={() => changeMonth(1)} className="h-8 w-8 rounded-lg"><ChevronRight size={16} /></Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-5">
                        <div className="grid grid-cols-7 gap-2 text-center mb-2">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                                <span key={i} className="text-xs font-bold text-faint">{d}</span>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-2">
                            {calendarDays.map((day, idx) => (
                                <div
                                    key={idx}
                                    className={`aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-colors border ${day.type === 'empty' ? 'bg-transparent border-transparent' :
                                        day.status === 'PRESENT' ? 'bg-mint-soft text-mint border-mint/20' :
                                            day.status === 'ABSENT' ? 'bg-berry-soft text-berry-text' :
                                                day.status === 'LATE' ? 'bg-sun-soft text-sun border-sun/20' :
                                                    'bg-surface-alt text-faint border-line'
                                        }`}
                                >
                                    {day.day}
                                </div>
                            ))}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-4 pt-4 border-t border-line">
                            {[
                                { label: 'Present', color: 'bg-mint' },
                                { label: 'Absent', color: 'bg-berry' },
                                { label: 'Late', color: 'bg-sun' }
                            ].map(legend => (
                                <div key={legend.label} className="flex items-center gap-1.5">
                                    <div className={`w-2.5 h-2.5 rounded-full ${legend.color}`}></div>
                                    <span className="text-xs font-medium text-muted-ink">{legend.label}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* History Table with Pagination */}
                <Card className="lg:col-span-2 flex flex-col">
                    <CardHeader className="p-5 border-b border-line">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Attendance log</CardTitle>
                                <CardDescription>Recent sessions</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1">
                        <div className="w-full overflow-x-auto min-h-[400px]">
                            <Table className="w-full border-separate border-spacing-0">
                                <TableHeader>
                                    <TableRow className="bg-surface-alt">
                                        <TableHead className="px-5 py-3 text-xs font-bold text-muted-ink border-b border-line">Date</TableHead>
                                        <TableHead className="px-5 py-3 text-xs font-bold text-muted-ink border-b border-line">Subject / class</TableHead>
                                        <TableHead className="px-5 py-3 text-xs font-bold text-muted-ink border-b border-line text-right">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedReport.map((record, idx) => (
                                        <TableRow key={idx} className="hover:bg-surface-alt transition-colors group">
                                            <TableCell className="px-5 py-4 border-b border-line">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-xl bg-surface-alt flex items-center justify-center text-muted-ink group-hover:bg-berry-soft group-hover:text-brand transition-colors">
                                                        <Calendar size={18} />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-ink leading-none mb-1">
                                                            {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </span>
                                                        <span className="text-xs text-muted-ink">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-5 py-4 border-b border-line">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-ink leading-none mb-1">
                                                        {record.subject || "General"}
                                                    </span>
                                                    <span className="text-xs text-muted-ink">{record.class || "Unified Node"}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-5 py-4 border-b border-line text-right">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusPill(record.status)}`}>
                                                    <span className={`h-1.5 w-1.5 rounded-full ${statusDot(record.status)}`}></span>
                                                    {formatStatus(record.status)}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {safeReport.length === 0 && !loading && (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center">
                                                <DishuEmpty
                                                    title="No attendance yet"
                                                    message="Your attendance records will show up here once classes are marked."
                                                />
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination Bar */}
                        {totalPages > 1 && (
                            <div className="p-4 border-t border-line flex items-center justify-between gap-4">
                                <p className="text-sm text-muted-ink">
                                    Showing <span className="text-ink font-bold">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, safeReport.length)}</span> of {safeReport.length}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage(1)}
                                        disabled={currentPage === 1}
                                        className="h-9 w-9"
                                    >
                                        <ChevronFirst size={16} />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="h-9 w-9"
                                    >
                                        <ChevronLeft size={16} />
                                    </Button>
                                    <div className="h-9 px-3 rounded-xl bg-white border border-line-strong flex items-center justify-center text-sm font-bold text-ink mx-1">
                                        {currentPage} / {totalPages}
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="h-9 w-9"
                                    >
                                        <ChevronRight size={16} />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage(totalPages)}
                                        disabled={currentPage === totalPages}
                                        className="h-9 w-9"
                                    >
                                        <ChevronLast size={16} />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default StudentAttendanceView;
