'use client';

import React, { useState, useMemo } from 'react';
import {
    AlertCircle,
    ShieldCheck,
    Download,
    ClipboardCheck,
    Layers,
    User,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Select,
    Badge,
    IconTile,
    Input,
    SearchInput,
    Field
} from "@/component/ui/CustomUI"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/component/ui/Table/BaseTable';
import { motion, AnimatePresence } from 'framer-motion';
import { DishuEmpty } from '@/components/Dishu';

const StaffAttendanceView = ({
    markingContext,
    date,
    setDate,
    selectedItem,
    setSelectedItem,
    students,
    handleStatusChange,
    handleSave,
    isSaving,
    isDateWithinRange,
    loading
}) => {
    const [searchQuery, setSearchQuery] = useState('');

    const stats = useMemo(() => {
        const total = students.length;
        const present = students.filter(s => s.status === 'PRESENT').length;
        const absent = students.filter(s => s.status === 'ABSENT').length;
        const late = students.filter(s => s.status === 'LATE').length;
        const progress = total > 0 ? Math.round(((present + absent + late) / total) * 100) : 0;
        return { total, present, absent, late, progress };
    }, [students]);

    const filteredStudents = useMemo(() => {
        let list = students.filter(s =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (s.rollNumber && String(s.rollNumber).toLowerCase().includes(searchQuery.toLowerCase()))
        );

        return list.sort((a, b) => {
            const rollA = parseInt(a.rollNumber) || 0;
            const rollB = parseInt(b.rollNumber) || 0;
            if (rollA !== rollB) return rollA - rollB;
            return a.name.localeCompare(b.name);
        });
    }, [students, searchQuery]);

    // Selected P/A/L button: status colour fill (Button has no mint/sun fill variant).
    const activeStatusClass = (val) => (
        val === 'PRESENT' ? '!bg-mint !text-white !border-mint' :
        val === 'ABSENT' ? '!bg-danger !text-white !border-danger' :
        '!bg-sun !text-white !border-sun'
    );
    const formatStatus = (status) => {
        if (!status) return status;
        const str = String(status).replace(/_/g, ' ').toLowerCase();
        return str.charAt(0).toUpperCase() + str.slice(1);
    };
    const statusButtonClass = (student, val) => (
        student.status === val ? activeStatusClass(val) : '!border-line-strong !text-muted-ink hover:!text-ink'
    );

    const AttendanceButtons = ({ student, compact = false }) => (
        <div className={`flex items-center gap-1 sm:gap-2 ${compact ? 'justify-end' : 'justify-end'}`}>
            {[
                { label: 'P', full: 'Present', val: 'PRESENT', color: 'emerald' },
                { label: 'A', full: 'Absent', val: 'ABSENT', color: 'rose' },
                { label: 'L', full: 'Late', val: 'LATE', color: 'amber' }
            ].map((btn) => (
                <Button
                    key={btn.val}
                    type="button"
                    variant="outline"
                    size={compact ? 'icon-sm' : 'xs'}
                    aria-pressed={student.status === btn.val}
                    onClick={() => handleStatusChange(student.id, btn.val)}
                    className={statusButtonClass(student, btn.val)}
                >
                    <span className={compact ? 'inline' : 'hidden sm:inline'}>{btn.full}</span>
                    <span className={compact ? 'hidden' : 'sm:hidden'}>{btn.label}</span>
                    {compact && btn.label}
                </Button>
            ))}
        </div>
    );

    return (
        <div className="w-full space-y-6 sm:space-y-8 max-w-full mx-auto pb-10 px-4 sm:px-6 overflow-hidden">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <IconTile icon={ClipboardCheck} accent="berry" size="md" />
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Mark attendance</h1>
                        <p className="text-sm text-muted-ink mt-0.5">Select class and record student presence</p>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {!isDateWithinRange && (
                        <Badge variant="error" icon={AlertCircle} className="h-9 px-3 text-xs">
                            Marking window closed
                        </Badge>
                    )}
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={handleSave}
                            disabled={students.length === 0 || !isDateWithinRange}
                            loading={isSaving}
                            leftIcon={<ShieldCheck size={16} />}
                            className="flex-1 sm:flex-none"
                        >
                            {isSaving ? "Saving..." : "Submit attendance"}
                        </Button>
                        <Button variant="outline" leftIcon={<Download size={16} />} className="flex-1 sm:flex-none">
                            Export PDF
                        </Button>
                    </div>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative overflow-hidden rounded-2xl bg-brand">
                    <div className="pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full bg-white/10" />
                    <div className="pointer-events-none absolute right-14 -bottom-16 h-28 w-28 rounded-full bg-brand-deep/30" />
                    <div className="p-5 flex flex-col justify-between h-full min-h-[128px] relative">
                        <div>
                            <p className="text-sm font-medium text-white/85 mb-1">Marking progress</p>
                            <h2 className="text-4xl font-bold text-white">{stats.progress}%</h2>
                        </div>
                        <div className="w-full bg-white/20 h-2 rounded-full mt-4 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${stats.progress}%` }}
                                className="bg-white h-full rounded-full"
                                transition={{ duration: 0.5, ease: "easeOut" }}
                            />
                        </div>
                    </div>
                </div>

                {[
                    { label: 'Total students', value: stats.total, icon: User, accent: 'sky' },
                    { label: 'Marked present', value: stats.present, icon: CheckCircle2, accent: 'mint' },
                    { label: 'Marked absent', value: stats.absent, icon: XCircle, accent: 'berry' }
                ].map((stat, idx) => (
                    <Card key={idx}>
                        <CardContent className="p-5 flex items-center gap-4">
                            <IconTile icon={stat.icon} accent={stat.accent} size="lg" />
                            <div>
                                <p className="text-sm font-medium text-muted-ink mb-0.5">{stat.label}</p>
                                <h2 className="text-3xl font-bold text-ink leading-tight">
                                    {stat.value}
                                </h2>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Filter Section */}
            <Card className="sticky top-0 z-20 overflow-visible">
                <CardContent className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-end">
                        <Field label="Date">
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </Field>

                        <div className="sm:col-span-1 md:col-span-2 space-y-2">
                            <span className="block text-sm font-medium text-ink">Class</span>
                            {markingContext?.context?.length === 0 ? (
                                <div className="h-12 rounded-xl bg-red-50 text-danger font-bold text-sm flex items-center gap-2 px-4">
                                    <AlertCircle size={16} /> No classes assigned
                                </div>
                            ) : markingContext?.attendanceType === 'DAY_WISE' ? (
                                <div className="h-12 rounded-xl bg-surface-alt border border-line-strong px-4 flex items-center gap-2">
                                    <Layers size={16} className="text-brand shrink-0" />
                                    <span className="text-[15px] font-bold text-ink truncate">
                                        {markingContext.context[0]?.name || "Primary Class Node"}
                                    </span>
                                </div>
                            ) : (
                                <Select
                                    value={selectedItem}
                                    onValueChange={setSelectedItem}
                                    placeholder="Select class for marking"
                                    aria-label="Class"
                                    options={(markingContext?.context || []).map((item) => ({
                                        value: item.type === 'DAY_WISE' ? item.id : `${item.classId}|${item.subjectId}`,
                                        label: item.name || `${item.className} - ${item.subjectName}`
                                    }))}
                                />
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Student list */}
            <Card className="flex flex-col">
                <CardHeader className="border-b border-line p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="shrink-0">
                            <CardTitle>Students</CardTitle>
                            <CardDescription>Mark each student present, absent or late</CardDescription>
                        </div>
                        <SearchInput
                            value={searchQuery}
                            onValueChange={setSearchQuery}
                            placeholder="Search by name or roll no..."
                            className="w-full sm:w-72 shrink-0"
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {/* Desktop View */}
                    <div className="hidden sm:block w-full overflow-x-auto">
                        <Table className="w-full border-separate border-spacing-0">
                            <TableHeader>
                                <TableRow className="bg-surface-alt">
                                    <TableHead className="w-24 px-5 py-3 text-xs font-bold text-muted-ink border-b border-line text-center">Roll no.</TableHead>
                                    <TableHead className="px-5 py-3 text-xs font-bold text-muted-ink border-b border-line">Student name</TableHead>
                                    <TableHead className="w-64 px-5 py-3 text-xs font-bold text-muted-ink border-b border-line text-right">Attendance</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <AnimatePresence mode="popLayout">
                                    {filteredStudents.map((student) => (
                                        <TableRow key={student.id} className="hover:bg-surface-alt transition-colors group">
                                            <TableCell className="px-5 py-4 font-bold text-ink-soft text-sm text-center border-b border-line">
                                                {student.rollNumber || '-'}
                                            </TableCell>
                                            <TableCell className="px-5 py-4 border-b border-line">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-ink text-[15px] block">
                                                        {student.name}
                                                    </span>
                                                    <span className="text-xs text-muted-ink mt-0.5">Active enrollment</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-5 py-4 text-right border-b border-line">
                                                <AttendanceButtons student={student} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </AnimatePresence>
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile View */}
                    <div className="sm:hidden space-y-2 p-3 bg-surface-alt">
                        {filteredStudents.map((student) => (
                            <div key={student.id} className="flex items-center gap-3 p-3.5 bg-white border border-line-strong rounded-xl">
                                <div className="shrink-0 w-9 h-9 flex items-center justify-center bg-surface-alt rounded-lg text-xs font-bold text-ink-soft">
                                    {student.rollNumber || '-'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-ink truncate">{student.name}</p>
                                    <p className="text-xs text-muted-ink mt-0.5">Status: {formatStatus(student.status)}</p>
                                </div>
                                <div className="shrink-0">
                                    <div className="flex items-center gap-1.5">
                                        {[
                                            { label: 'P', val: 'PRESENT', color: 'emerald' },
                                            { label: 'A', val: 'ABSENT', color: 'rose' },
                                            { label: 'L', val: 'LATE', color: 'amber' }
                                        ].map((btn) => (
                                            <Button
                                                key={btn.val}
                                                type="button"
                                                variant="outline"
                                                size="icon-sm"
                                                aria-label={btn.val.charAt(0) + btn.val.slice(1).toLowerCase()}
                                                aria-pressed={student.status === btn.val}
                                                onClick={() => handleStatusChange(student.id, btn.val)}
                                                className={`text-xs ${statusButtonClass(student, btn.val)}`}
                                            >
                                                {btn.label}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredStudents.length === 0 && !loading && (
                        <DishuEmpty
                            title="No students found"
                            message="No students match your search or the selected class."
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default StaffAttendanceView;
