'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import {
    ArrowLeft,
    User,
    MapPin,
    GraduationCap,
    Calendar,
    ChevronRight,
    Shield,
    Layers,
    Zap,
    ArrowUpRight,
    MoreVertical,
    Download
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Badge,
    Button,
    IconTile,
    LoadingState,
    Tabs,
    TabsList,
    TabsTrigger,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    CardDescription
} from '@/component/ui/CustomUI';
import { motion, AnimatePresence } from 'framer-motion';
import { DishuEmpty } from '@/components/Dishu';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

const ACCENT_COLORS = [
    { bg: 'bg-brand-soft', border: 'border-brand-tint', text: 'text-brand-deep' },
    { bg: 'bg-sky-soft', border: 'border-sky-100', text: 'text-sky-600' },
    { bg: 'bg-grape-soft', border: 'border-purple-100', text: 'text-grape' },
    { bg: 'bg-mint-soft', border: 'border-emerald-100', text: 'text-mint' },
    { bg: 'bg-berry-soft', border: 'border-rose-100', text: 'text-berry' },
];

const formatTime = (time) => {
    if (!time || typeof time !== 'string' || !time.includes(':')) return time ?? '';
    const lo = time.toLowerCase();
    const isPM = lo.includes('pm'), isAM = lo.includes('am');
    const parts = time.replace(/[ap]m/gi, '').trim().split(':');
    let h = parseInt(parts[0]), m = parseInt(parts[1]);
    if (isNaN(h) || isNaN(m)) return time;
    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;
    const ampm = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
};

const timeToMinutes = (time) => {
    if (!time || typeof time !== 'string' || !time.includes(':')) return 0;
    const lo = time.toLowerCase();
    const isPM = lo.includes('pm'), isAM = lo.includes('am');
    const parts = time.replace(/[ap]m/gi, '').trim().split(':');
    let h = parseInt(parts[0]), m = parseInt(parts[1] ?? 0);
    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;
    return h * 60 + m;
};

const getColorForSubject = (subjectId) => {
    if (!subjectId) return ACCENT_COLORS[0];
    return ACCENT_COLORS[
        subjectId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % ACCENT_COLORS.length
    ];
};

const currentDayName = (() => {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return days[new Date().getDay()];
})();

export default function TimetablePage() {
    const router = useRouter();
    const { token, selectedRole, selectedUserId, user, displayName, selectedChild } = useAuth();
    const [timetable, setTimetable] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState(
        DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]
    );

    useEffect(() => { fetchTimetable(); }, [token, selectedRole, selectedChild, selectedUserId]);

    const fetchTimetable = async () => {
        if (!token || !selectedRole) { setLoading(false); return; }
        setLoading(true);
        try {
            let base = process.env.NEXT_PUBLIC_API_URL;
            // Use the new unified endpoint for all roles
            const ep = '/timetable/my-timetable';

            const res = await fetch(`${base}${ep}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId ?? '',
                },
            });
            const json = await res.json();
            setTimetable(json.success ? json.data : []);
        } catch (e) {
            console.error('Timetable fetch failed', e);
            setTimetable([]);
        } finally {
            setLoading(false);
        }
    };

    const groupedTimetable = useMemo(() =>
        timetable.reduce((acc, e) => {
            if (!acc[e.day]) acc[e.day] = [];
            acc[e.day].push(e);
            return acc;
        }, {}),
        [timetable]);

    const visibleDays = useMemo(() => {
        const base = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
        if (timetable.some(t => t.day === 'SATURDAY')) base.push('SATURDAY');
        if (timetable.some(t => t.day === 'SUNDAY')) base.push('SUNDAY');
        return base;
    }, [timetable]);

    const intervals = useMemo(() => {
        if (!timetable.length) return [];
        const times = new Set();
        timetable.forEach(t => { times.add(t.startTime); times.add(t.endTime); });
        const sorted = [...times].sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
        return sorted.slice(0, -1).map((s, i) => ({ start: s, end: sorted[i + 1] }));
    }, [timetable]);

    const renderGridCell = (day, interval) => {
        const entry = (groupedTimetable[day] ?? []).find(e =>
            timeToMinutes(e.startTime) <= timeToMinutes(interval.start) &&
            timeToMinutes(e.endTime) >= timeToMinutes(interval.end)
        );
        if (!entry) return (
            <div className="h-full w-full border-r border-b border-line min-h-[90px] flex items-center justify-center bg-white">
                <div className="w-1 h-1 rounded-full bg-line-strong" />
            </div>
        );
        const s = getColorForSubject(entry.subjectId);
        const isFirst = entry.startTime === interval.start;
        return (
            <div className="h-full w-full border-r border-b border-line p-1.5 min-h-[90px] bg-white">
                <div className={`h-full w-full rounded-xl ${s.bg} border ${s.border} p-3 transition-colors duration-200 flex flex-col justify-between overflow-hidden relative`}>
                    {isFirst ? (
                        <div className="relative z-10">
                            <h4 className={`text-[13px] font-bold ${s.text} leading-tight mb-1 truncate`}>
                                {entry.subject?.name}
                            </h4>
                            <div className="space-y-0.5">
                                <p className="text-xs font-medium text-ink-soft flex items-center gap-1">
                                    {selectedRole === 'STAFF'
                                        ? <><Layers size={11} className="text-faint" /><span>{entry.class?.standard?.name}-{entry.class?.division?.name}</span></>
                                        : <><User size={11} className="text-faint" /><span>{entry.staff?.user?.name}</span></>}
                                </p>
                                <p className="text-xs font-medium text-muted-ink flex items-center gap-1">
                                    <MapPin size={11} className="text-faint" /><span>{entry.room || 'N/A'}</span>
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full w-full flex items-center justify-center">
                            <div className={`w-1 h-1 rounded-full ${s.text.replace('text-', 'bg-')} opacity-30`} />
                        </div>
                    )}
                </div>
            </div>
        );
    };

    if (loading) return <LoadingState message="Synchronizing timetable..." className="min-h-[60vh]" />;

    const dayEntries = (groupedTimetable[selectedDay] || [])
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    const footerCard = "p-5 relative overflow-hidden";
    const footerTitle = "text-base font-bold text-ink mb-1";
    const footerText = "text-sm text-muted-ink leading-relaxed";

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
                <div className="flex items-center gap-4">
                    <IconTile icon={Calendar} accent="mint" size="lg" />
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Time table</h1>
                        <p className="text-sm text-muted-ink mt-0.5">
                            {selectedRole === 'STAFF' && `${displayName} · Teaching Node Operations`}
                            {selectedRole === 'STUDENT' && (timetable[0]?.class ? `${timetable[0].class.standard?.name} - ${timetable[0].class.division?.name}` : "Student Schedule")}
                            {selectedRole === 'PARENT' && `${selectedChild?.name ?? "Student Schedule"}`}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
                        Download time table
                    </Button>
                </div>
            </div>

            {/* Desktop View */}
            <div className="hidden lg:block overflow-hidden rounded-2xl border border-line-strong bg-white">
                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-surface-alt">
                                <th className="px-5 py-4 text-left border-r border-b border-line w-40">
                                    <span className="text-xs font-bold text-muted-ink">Time slot</span>
                                </th>
                                {visibleDays.map(day => (
                                    <th key={day} className={`px-5 py-4 text-center border-r border-b border-line min-w-[180px] transition-colors ${day === currentDayName ? 'bg-brand-soft' : ''}`}>
                                        <p className={`text-xs font-bold ${day === currentDayName ? 'text-brand-deep' : 'text-muted-ink'}`}>
                                            {day.charAt(0) + day.slice(1).toLowerCase()}
                                        </p>
                                        {day === currentDayName && (
                                            <div className="mt-1 flex justify-center">
                                                <div className="w-1 h-1 rounded-full bg-brand" />
                                            </div>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {intervals.length === 0 ? (
                                <tr>
                                    <td colSpan={visibleDays.length + 1}>
                                        <DishuEmpty size={72} title="No classes scheduled" message="Your weekly timetable will show up here once it's published." />
                                    </td>
                                </tr>
                            ) : intervals.map((iv, idx) => (
                                <tr key={idx} className="group/row">
                                    <td className="px-5 py-4 border-r border-b border-line align-top bg-white group-hover/row:bg-surface-alt transition-colors">
                                        <span className="text-lg font-bold text-ink tracking-tight block leading-none">{formatTime(iv.start).split(' ')[0]}</span>
                                        <span className="text-xs font-medium text-muted-ink mt-1 block">{formatTime(iv.start).split(' ')[1]}</span>
                                    </td>
                                    {visibleDays.map(day => (
                                        <td key={`${day}-${idx}`} className="p-0">{renderGridCell(day, iv)}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile View */}
            <div className="lg:hidden space-y-6">
                <Tabs value={selectedDay} onValueChange={setSelectedDay}>
                    <TabsList className="flex w-full overflow-x-auto no-scrollbar">
                        {DAYS.map(day => (
                            <TabsTrigger key={day} value={day} className="flex-shrink-0 font-bold text-[13px]">
                                {day.charAt(0) + day.substring(1, 3).toLowerCase()}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                <div className="space-y-3">
                    {dayEntries.length === 0 && (
                        <Card>
                            <DishuEmpty title="No classes today" message="Enjoy the break! Classes for this day will show up here." />
                        </Card>
                    )}

                    {dayEntries.map((entry, idx) => (
                        <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                        >
                            <Card className="overflow-hidden">
                                <div className="flex min-h-[100px]">
                                    <div className="w-24 bg-surface-alt p-5 flex flex-col justify-center items-center border-r border-line">
                                        <p className="text-lg font-bold text-ink tracking-tight leading-none">{formatTime(entry.startTime).split(' ')[0]}</p>
                                        <p className="text-xs font-medium text-muted-ink mt-1">{formatTime(entry.startTime).split(' ')[1]}</p>
                                    </div>
                                    <div className="flex-1 p-5 flex flex-col justify-center space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="primary">
                                                {entry.subject?.name}
                                            </Badge>
                                        </div>
                                        <h3 className="text-base font-bold text-ink leading-tight">
                                            {entry.subject?.name}
                                        </h3>
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1.5 text-ink-soft font-medium text-xs">
                                                <User size={12} className="text-faint" />
                                                <span>{selectedRole === 'STAFF' ? `${entry.class?.standard?.name}-${entry.class?.division?.name}` : entry.staff?.user?.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-muted-ink font-medium text-xs">
                                                <MapPin size={12} className="text-faint" />
                                                <span>{entry.room || 'Node 102'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Status Footer */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {selectedRole === 'STUDENT' && (
                    <>
                        <Card className={footerCard}>
                            <IconTile icon={Shield} accent="orange" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Academic growth</h4>
                            <p className={footerText}>
                                Your journey to excellence starts with a single step. Keep learning and growing!
                            </p>
                        </Card>
                        <Card className={footerCard}>
                            <IconTile icon={Zap} accent="sky" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Skill mastery</h4>
                            <p className={footerText}>
                                Every class is an opportunity to sharpen your mind and build your bright future.
                            </p>
                        </Card>
                        <Card className={footerCard}>
                            <IconTile icon={Layers} accent="grape" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Weekly progress</h4>
                            <p className={footerText}>
                                {timetable.length} active sessions scheduled this week. Consistency is the key!
                            </p>
                        </Card>
                    </>
                )}
                {selectedRole === 'STAFF' && (
                    <>
                        <Card className={footerCard}>
                            <IconTile icon={Shield} accent="orange" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Teaching impact</h4>
                            <p className={footerText}>
                                You aren&apos;t just teaching a class; you&apos;re shaping the future leaders of tomorrow.
                            </p>
                        </Card>
                        <Card className={footerCard}>
                            <IconTile icon={Zap} accent="sky" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Class harmony</h4>
                            <p className={footerText}>
                                Your guidance is the compass that leads students to their fullest potential.
                            </p>
                        </Card>
                        <Card className={footerCard}>
                            <IconTile icon={Layers} accent="grape" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Node load</h4>
                            <p className={footerText}>
                                Managing {timetable.length} active teaching sessions across institutional cycles.
                            </p>
                        </Card>
                    </>
                )}
                {selectedRole === 'PARENT' && (
                    <>
                        <Card className={footerCard}>
                            <IconTile icon={Shield} accent="orange" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Growth tracking</h4>
                            <p className={footerText}>
                                Stay connected with your child&apos;s academic journey and celebrate every milestone.
                            </p>
                        </Card>
                        <Card className={footerCard}>
                            <IconTile icon={Zap} accent="sky" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Future ready</h4>
                            <p className={footerText}>
                                Consistent learning today builds the foundation for a successful tomorrow.
                            </p>
                        </Card>
                        <Card className={footerCard}>
                            <IconTile icon={Layers} accent="grape" size="sm" className="mb-3" />
                            <h4 className={footerTitle}>Learning support</h4>
                            <p className={footerText}>
                                Supporting {timetable.length} core subject sessions for balanced academic development.
                            </p>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}
