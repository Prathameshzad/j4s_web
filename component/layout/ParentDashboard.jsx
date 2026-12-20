'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Trophy, 
    FileText, 
    CheckCircle2, 
    Users, 
    MessageSquare, 
    Calendar,
    BookOpen,
    Clock,
    MapPin,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    ChevronUp,
    Send,
    AlertCircle
} from 'lucide-react';
import {
    Card,
    CardContent,
    Badge,
    Button,
    IconButton,
    Chip,
    IconTile,
    UserAvatar,
    Textarea,
    Field,
    Tabs,
    TabsList,
    TabsTrigger,
} from '@/component/ui/CustomUI';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { DishuEmpty } from '@/components/Dishu';

// Import our gorgeous shared dashboard modules
import DashboardHeader from '../dashboard/DashboardHeader';
import QuickAccess from '../dashboard/QuickAccess';
import StatsGrid from '../dashboard/StatsGrid';
import RecentNotices from '../dashboard/RecentNotices';

const ATTENDANCE_TODAY = {
    PRESENT: { label: 'Present today', variant: 'success' },
    LATE: { label: 'Late today', variant: 'warning' },
    HALF_DAY: { label: 'Half day today', variant: 'info' },
    ABSENT: { label: 'Absent today', variant: 'error' },
};

const HOMEWORK_STATUS = {
    PENDING: { label: 'Pending', variant: 'warning' },
    SUBMITTED: { label: 'Submitted', variant: 'info' },
    LATE: { label: 'Submitted late', variant: 'warning' },
    REJECTED: { label: 'Needs changes', variant: 'error' },
    GRADED: { label: 'Graded', variant: 'success' },
};

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const ParentDashboard = ({ stats = {}, onRefresh }) => {
    const router = useRouter();
    const { token, selectedProfile, selectedChild } = useAuth();
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // Homework states
    const [activeHwFilter, setActiveHwFilter] = useState('ALL');
    const [expandedHwId, setExpandedHwId] = useState(null);
    const [submittingHwId, setSubmittingHwId] = useState(null);
    const [submissionContent, setSubmissionContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [subSuccessHwId, setSubSuccessHwId] = useState(null);
    const [submitError, setSubmitError] = useState('');

    const handleSubmitHomework = async (homeworkId) => {
        if (!submissionContent.trim()) return;
        setIsSubmitting(true);
        setSubmitError('');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homework/${homeworkId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': 'PARENT',
                    'x-selected-user-id': selectedProfile?.userId || ''
                },
                body: JSON.stringify({ content: submissionContent, studentId: child.id })
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.message);

            setIsSubmitting(false);
            setSubSuccessHwId(homeworkId);
            setSubmittingHwId(null);
            setSubmissionContent('');

            // Reload so the homework shows as submitted and the counts change
            onRefresh?.();

            setTimeout(() => {
                setSubSuccessHwId(null);
            }, 3000);
        } catch (error) {
            console.error('Submit homework error:', error);
            setIsSubmitting(false);
            setSubmitError(error.message || 'Failed to submit homework. Please try again.');
        }
    };

    const child = stats.children?.find(c => c.id === selectedChild?.id || c.id === selectedChild?.studentId) || stats.children?.[0];

    const attendanceHistory = child?.attendanceHistory;

    // Calendar logic
    const calendarDays = React.useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const days = [];
        for (let i = 0; i < firstDay; i++) days.push({ type: 'empty' });

        const history = attendanceHistory || [];
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const attendance = history.find(r => r.date === dateStr);
            days.push({
                day: d,
                type: 'day',
                status: attendance?.status || null,
                date: dateStr
            });
        }
        return days;
    }, [currentMonth, attendanceHistory]);

    const changeMonth = (offset) => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
    };

    // Framer motion standard presets
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    if (!child) {
        return (
            <div className="space-y-8 pb-10 max-w-[1600px] mx-auto">
                <DashboardHeader />
                <DishuEmpty
                    title="No child linked yet"
                    message="Ask the school office to link your child to this account."
                />
            </div>
        );
    }

    const today = ATTENDANCE_TODAY[child.attendanceToday] || { label: 'Attendance not marked yet', variant: 'neutral' };
    const classTeacher = child.class?.classTeacher;
    const homeworks = child.homeworks.filter(h => activeHwFilter === 'ALL' || h.status === activeHwFilter);

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8 pb-10 max-w-[1600px] mx-auto"
        >
            {/* Header Greeting */}
            <DashboardHeader />
            <QuickAccess role="PARENT" />

            {/* Selected child summary card */}
            <motion.div variants={itemVariants}>
                <Card>
                    <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-5">
                        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                            <div className="w-14 h-14 rounded-2xl bg-brand-soft text-brand-deep flex items-center justify-center font-bold text-lg shrink-0">
                                {child.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'S'}
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                    <h3 className="text-xl font-bold text-ink leading-none">
                                        {child.name}
                                    </h3>
                                    <Badge variant={today.variant}>{today.label}</Badge>
                                </div>
                                <p className="text-sm text-muted-ink flex items-center gap-2 justify-center sm:justify-start">
                                    <span>{child.class?.name || 'No class assigned'}</span>
                                    {child.rollNumber && (
                                        <>
                                            <span className="w-1 h-1 rounded-full bg-line-strong" />
                                            <span>Roll no: {child.rollNumber}</span>
                                        </>
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 w-full md:w-auto justify-center">
                            <Button
                                variant="outline"
                                onClick={() => router.push('/dashboard/performance')}
                            >
                                <Trophy size={16} /> Exam results
                            </Button>
                            <Button
                                onClick={() => router.push('/dashboard/leave/add')}
                            >
                                <FileText size={16} /> Request leave
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Metrics Status Grid for Selected Child */}
            <motion.div variants={itemVariants}>
                <StatsGrid stats={child.stats} />
            </motion.div>

            {/* Split Page Contents */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* Left 8 columns: Attendance calendar & homework */}
                <div className="lg:col-span-8 space-y-6">

                    {/* Interactive Attendance Calendar Card */}
                    <motion.div variants={itemVariants}>
                        <Card className="p-5 sm:p-6">
                            <div className="pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line">
                                <div className="flex items-center gap-3">
                                    <IconTile icon={Calendar} accent="mint" size="md" />
                                    <div>
                                        <h3 className="text-base font-bold text-ink">Attendance calendar</h3>
                                        <p className="text-sm text-muted-ink mt-0.5">Daily presence, month by month</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 self-start sm:self-auto bg-surface-alt p-1 rounded-xl border border-line-strong">
                                    <IconButton
                                        label="Previous month"
                                        icon={<ChevronLeft size={16} />}
                                        size="sm"
                                        shape="rounded"
                                        onClick={() => changeMonth(-1)}
                                    />
                                    <span className="text-sm font-bold text-ink w-32 text-center select-none">
                                        {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                    </span>
                                    <IconButton
                                        label="Next month"
                                        icon={<ChevronRight size={16} />}
                                        size="sm"
                                        shape="rounded"
                                        onClick={() => changeMonth(1)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-7 gap-2 text-center mb-3">
                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                                    <span key={i} className="text-xs font-bold text-faint select-none">{d}</span>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-2">
                                {calendarDays.map((day, idx) => (
                                    <div
                                        key={idx}
                                        className={`aspect-square rounded-xl flex items-center justify-center text-sm font-bold transition-colors border ${
                                            day.type === 'empty' ? 'bg-transparent border-transparent pointer-events-none' :
                                            day.status === 'PRESENT' ? 'bg-mint-soft text-mint border-mint/20' :
                                            day.status === 'ABSENT' ? 'bg-berry-soft text-berry-text' :
                                            day.status === 'LATE' ? 'bg-sun-soft text-sun border-sun/20' :
                                            day.status === 'HALF_DAY' ? 'bg-sky-soft text-sky border-sky/20' :
                                            'bg-surface-alt text-faint border-line'
                                        }`}
                                    >
                                        {day.day}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 flex flex-wrap gap-4 pt-4 border-t border-line select-none">
                                {[
                                    { label: 'Present', color: 'bg-mint' },
                                    { label: 'Absent', color: 'bg-berry' },
                                    { label: 'Late', color: 'bg-sun' },
                                    { label: 'Half day', color: 'bg-sky' }
                                ].map(legend => (
                                    <div key={legend.label} className="flex items-center gap-1.5">
                                        <div className={`w-2.5 h-2.5 rounded-full ${legend.color}`}></div>
                                        <span className="text-xs font-medium text-muted-ink">{legend.label}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </motion.div>

                    {/* Homework Board Card */}
                    <motion.div variants={itemVariants}>
                        <Card className="p-5 sm:p-6">
                            <div className="pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line">
                                <div className="flex items-center gap-3">
                                    <IconTile icon={BookOpen} accent="grape" size="md" />
                                    <div>
                                        <h3 className="text-base font-bold text-ink">Homework</h3>
                                        <p className="text-sm text-muted-ink mt-0.5">
                                            The latest assignments, grades and online submission
                                        </p>
                                    </div>
                                </div>

                                {/* Segmented filter tabs */}
                                <Tabs value={activeHwFilter} onValueChange={setActiveHwFilter} className="select-none">
                                    <TabsList className="flex-wrap">
                                        {['ALL', 'PENDING', 'SUBMITTED', 'GRADED'].map((filter) => (
                                            <TabsTrigger key={filter} value={filter} className="px-3 py-1.5 text-[13px]">
                                                {filter.charAt(0) + filter.slice(1).toLowerCase()}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                            </div>

                            {/* Assignments List */}
                            <div className="space-y-3">
                                {homeworks.length === 0 ? (
                                    <DishuEmpty
                                        title="No homework here"
                                        message="New assignments from teachers will show up here."
                                    />
                                ) : (
                                    homeworks.map((hw) => {
                                        const isExpanded = expandedHwId === hw.id;
                                        const isSubmittingThis = submittingHwId === hw.id;
                                        const isSuccessThis = subSuccessHwId === hw.id;

                                        const getSubjectTone = (subject) => {
                                            const subLower = subject?.toLowerCase() || '';
                                            if (subLower.includes('math')) return 'sky';
                                            if (subLower.includes('sci')) return 'mint';
                                            if (subLower.includes('eng')) return 'grape';
                                            return 'orange';
                                        };

                                        return (
                                            <motion.div
                                                key={hw.id}
                                                layout
                                                className={`p-4 rounded-xl border transition-colors ${
                                                    isExpanded
                                                        ? 'bg-surface-alt border-line-strong'
                                                        : 'bg-white border-line hover:border-line-strong'
                                                }`}
                                            >
                                                {/* Header Line */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <Chip tone={getSubjectTone(hw.subject)} className="shrink-0">
                                                            {hw.subject}
                                                        </Chip>
                                                        <h4 className="text-[15px] font-bold text-ink truncate max-w-[280px]">
                                                            {hw.title}
                                                        </h4>
                                                    </div>

                                                    <div className="flex items-center gap-2 self-end sm:self-auto select-none">
                                                        <Badge variant={HOMEWORK_STATUS[hw.status]?.variant || 'neutral'}>
                                                            {HOMEWORK_STATUS[hw.status]?.label || hw.status}{hw.status === 'GRADED' && hw.grade ? `: ${hw.grade}` : ''}
                                                        </Badge>

                                                        <IconButton
                                                            label={isExpanded ? 'Hide details' : 'Show details'}
                                                            icon={isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                            size="sm"
                                                            shape="rounded"
                                                            onClick={() => setExpandedHwId(isExpanded ? null : hw.id)}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Meta Row */}
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-xs font-medium text-muted-ink">
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={12} />
                                                        Due: {formatDate(hw.dueDate)}
                                                    </span>
                                                    <span className="w-1 h-1 rounded-full bg-line-strong" />
                                                    <span className="flex items-center gap-1">
                                                        <Users size={12} />
                                                        By: {hw.teacher}
                                                    </span>
                                                </div>

                                                {/* Expanded Details Body */}
                                                <AnimatePresence>
                                                    {isExpanded && (
                                                        <motion.div
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            className="overflow-hidden mt-4 pt-4 border-t border-line space-y-4"
                                                        >
                                                            <div className="bg-white border border-line-strong p-3.5 rounded-xl">
                                                                <h5 className="text-[13px] font-bold text-ink-soft mb-1.5">Assignment details</h5>
                                                                <p className="text-sm text-ink-soft leading-relaxed">
                                                                    {hw.content}
                                                                </p>
                                                            </div>

                                                            {/* Shown once the teacher has checked it */}
                                                            {(hw.status === 'GRADED' || hw.feedback) && (
                                                                <div className="p-3.5 rounded-xl bg-mint-soft space-y-2">
                                                                    <div className="flex items-center justify-between">
                                                                        <h5 className="text-[13px] font-bold text-mint">Teacher&apos;s feedback</h5>
                                                                        {hw.grade && (
                                                                            <Chip tone="mint" className="!bg-white">
                                                                                Grade: {hw.grade}
                                                                            </Chip>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-sm text-ink-soft leading-relaxed">
                                                                        {hw.feedback || 'No written feedback.'}
                                                                    </p>
                                                                    {hw.submissionContent && (
                                                                        <div className="mt-2.5 pt-2 border-t border-mint/15">
                                                                            <span className="text-xs font-bold text-muted-ink block">Original submission</span>
                                                                            <span className="text-sm text-ink-soft">&quot;{hw.submissionContent}&quot;</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}

                                                            {/* If submitted, show user's submission */}
                                                            {hw.status === 'SUBMITTED' && hw.submissionContent && (
                                                                <div className="bg-white border border-line-strong p-3.5 rounded-xl">
                                                                    <h5 className="text-[13px] font-bold text-ink-soft mb-1.5">Child&apos;s answer (waiting for teacher check)</h5>
                                                                    <p className="text-sm text-ink-soft leading-relaxed">
                                                                        &quot;{hw.submissionContent}&quot;
                                                                    </p>
                                                                </div>
                                                            )}

                                                            {/* If pending, display online submission console */}
                                                            {hw.status === 'PENDING' && (
                                                                <div className="space-y-3 pt-1">
                                                                    {isSuccessThis ? (
                                                                        <div className="p-3.5 rounded-xl bg-mint-soft text-mint text-center flex flex-col items-center gap-1.5">
                                                                            <CheckCircle2 className="shrink-0" size={20} />
                                                                            <span className="text-sm font-bold">Assignment submitted successfully!</span>
                                                                        </div>
                                                                    ) : isSubmittingThis ? (
                                                                        <div className="bg-white border border-line-strong rounded-xl p-3.5 space-y-3">
                                                                            <Field label="Answer or document link">
                                                                                <Textarea
                                                                                    value={submissionContent}
                                                                                    onChange={(e) => setSubmissionContent(e.target.value)}
                                                                                    placeholder="Type assignment submission text, answer description, or shared Google Drive document link..."
                                                                                    rows={3}
                                                                                    className="resize-none"
                                                                                />
                                                                            </Field>

                                                                            {submitError && (
                                                                                <div className="text-sm font-medium text-danger flex items-center gap-1.5">
                                                                                    <AlertCircle size={14} />
                                                                                    {submitError}
                                                                                </div>
                                                                            )}

                                                                            <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                                                                <Button
                                                                                    type="button"
                                                                                    variant="outline"
                                                                                    onClick={() => setSubmittingHwId(null)}
                                                                                >
                                                                                    Cancel
                                                                                </Button>
                                                                                <Button
                                                                                    type="button"
                                                                                    onClick={() => handleSubmitHomework(hw.id)}
                                                                                    disabled={!submissionContent.trim()}
                                                                                    loading={isSubmitting}
                                                                                    leftIcon={<Send size={16} />}
                                                                                    className="flex-1"
                                                                                >
                                                                                    Submit assignment on behalf of child
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <Button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                setSubmittingHwId(hw.id);
                                                                                setSubmitError('');
                                                                            }}
                                                                            leftIcon={<Send size={16} />}
                                                                            fullWidth
                                                                        >
                                                                            Submit homework online
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </motion.div>
                                        );
                                    })
                                )}
                            </div>
                        </Card>
                    </motion.div>


                </div>

                {/* Right 4 columns: Recent notices, class teacher, timetable */}
                <div className="lg:col-span-4 space-y-6">

                    {/* Recent Notices Board */}
                    <motion.div variants={itemVariants}>
                        <RecentNotices notices={child.notices} showOwl={false} />
                    </motion.div>

                    {/* Class Teacher Spotlight */}
                    <motion.div variants={itemVariants}>
                        <Card className="p-5">
                            <div className="flex items-center gap-3 pb-4">
                                <IconTile icon={Users} accent="grape" size="md" />
                                <div>
                                    <h3 className="text-base font-bold text-ink leading-none">Class teacher</h3>
                                    <p className="text-sm text-muted-ink mt-1">Your child&apos;s class teacher</p>
                                </div>
                            </div>

                            {classTeacher ? (
                                <div className="p-3.5 rounded-xl bg-surface-alt flex items-center gap-3">
                                    <UserAvatar name={classTeacher.name || ''} size={44} />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-[15px] font-bold text-ink leading-none truncate">
                                            {classTeacher.name}
                                        </h4>
                                        <p className="text-xs text-muted-ink mt-1.5 leading-none">
                                            {classTeacher.designation || 'Class teacher'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="p-3.5 rounded-xl bg-surface-alt text-sm text-muted-ink">
                                    No class teacher has been assigned yet.
                                </p>
                            )}

                            <Button
                                onClick={() => router.push('/dashboard/chat')}
                                leftIcon={<MessageSquare size={16} />}
                                fullWidth
                                className="mt-4"
                            >
                                Open chat
                            </Button>
                        </Card>
                    </motion.div>

                    {/* Dynamic Class Timetable Card */}
                    <motion.div variants={itemVariants}>
                        <Card className="p-5">
                            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-line">
                                <IconTile icon={BookOpen} accent="mint" size="md" />
                                <div>
                                    <h3 className="text-base font-bold text-ink leading-none">Class timetable</h3>
                                    <p className="text-sm text-muted-ink mt-1">Today&apos;s schedule</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {child.timetable.length > 0 ? (
                                    child.timetable.map((entry, idx) => (
                                        <div
                                            key={entry.id || idx}
                                            className="p-3 rounded-xl hover:bg-surface-alt transition-colors flex items-center justify-between"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-bold text-ink truncate">
                                                    {entry.subject}
                                                </h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-xs text-muted-ink flex items-center gap-1">
                                                        <Clock size={12} />
                                                        {entry.time}
                                                    </span>
                                                    {entry.room && (
                                                        <span className="text-xs text-muted-ink flex items-center gap-1">
                                                            <MapPin size={12} />
                                                            {entry.room}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                {entry.teacher && <Badge variant="neutral">{entry.teacher.split(' ').slice(-1)[0]}</Badge>}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    /* Plain text (no owl): the homework list above may already show Dishu */
                                    <p className="text-center py-6 text-sm text-muted-ink">
                                        No classes scheduled for today.
                                    </p>
                                )}
                            </div>
                        </Card>
                    </motion.div>

                </div>

            </div>

        </motion.div>
    );
};

export default ParentDashboard;
