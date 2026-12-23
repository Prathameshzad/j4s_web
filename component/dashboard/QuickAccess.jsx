'use client';

import React from 'react';
import Link from 'next/link';
import {
    ClipboardCheck, Megaphone, MessagesSquare, FileHeart, BookOpenCheck, CalendarDays, Trophy, UserRound, Wallet,
} from 'lucide-react';
import { ACCENT, FEATURE } from '@/lib/theme';
import { useFeatures } from '@/app/context/FeatureContext';
import { featureForPath } from '@/utils/features';

/**
 * "Quick access" tile grid – the web twin of mobile ActionGrid
 * (mobile/src/modules/institute/components/ActionGrid.tsx), with the same labels,
 * subtitles, icons and feature colours per role.
 */
const ACTIONS = {
    STUDENT: [
        { icon: ClipboardCheck, label: 'Attendance', subtitle: 'Your presence record', feature: 'attendance', href: '/dashboard/attendance' },
        { icon: Megaphone, label: 'Notices', subtitle: 'School news', feature: 'notice', href: '/dashboard/notice' },
        { icon: CalendarDays, label: 'Timetable', subtitle: "Today's classes", feature: 'timetable', href: '/dashboard/timetable' },
        { icon: MessagesSquare, label: 'Chat', subtitle: 'Class conversations', feature: 'chat', href: '/dashboard/chat' },
        { icon: FileHeart, label: 'Leave', subtitle: 'Apply for leave', feature: 'leave', href: '/dashboard/leave' },
        { icon: BookOpenCheck, label: 'Homework', subtitle: 'Assignments & due dates', feature: 'homework', href: '/dashboard/homework' },
        { icon: Trophy, label: 'Exams', subtitle: 'Results & dates', feature: 'exam', href: '/dashboard/performance' },
        { icon: Wallet, label: 'Fees', subtitle: 'Invoices & payments', feature: 'fees', href: '/dashboard/payments' },
        { icon: UserRound, label: 'My Profile', subtitle: 'Account & details', feature: 'profile', href: '/dashboard/myprofile' },
    ],
    STAFF: [
        { icon: ClipboardCheck, label: 'Attendance', subtitle: 'Mark the roll call', feature: 'attendance', href: '/dashboard/attendance' },
        { icon: Megaphone, label: 'Notices', subtitle: 'Share an update', feature: 'notice', href: '/dashboard/notice' },
        { icon: BookOpenCheck, label: 'Homework', subtitle: 'Assign & review', feature: 'homework', href: '/dashboard/homework' },
        { icon: Trophy, label: 'Exams', subtitle: 'Enter marks', feature: 'exam', href: '/dashboard/exam' },
        { icon: CalendarDays, label: 'Timetable', subtitle: 'My lectures', feature: 'timetable', href: '/dashboard/timetable' },
        { icon: MessagesSquare, label: 'Chat', subtitle: 'Parents & classes', feature: 'chat', href: '/dashboard/chat' },
        { icon: FileHeart, label: 'Leave', subtitle: 'Requests & mine', feature: 'leave', href: '/dashboard/leave' },
        { icon: UserRound, label: 'My Profile', subtitle: 'Classes & subjects', feature: 'profile', href: '/dashboard/myprofile' },
    ],
    PARENT: [
        { icon: ClipboardCheck, label: 'Attendance', subtitle: 'Presence record', feature: 'attendance', href: '/dashboard/attendance' },
        { icon: Megaphone, label: 'Notices', subtitle: 'School news', feature: 'notice', href: '/dashboard/notice' },
        { icon: MessagesSquare, label: 'Chat', subtitle: 'Message teachers', feature: 'chat', href: '/dashboard/chat' },
        { icon: FileHeart, label: 'Leave', subtitle: 'Apply for leave', feature: 'leave', href: '/dashboard/leave' },
        { icon: BookOpenCheck, label: 'Homework', subtitle: 'Tasks & status', feature: 'homework', href: '/dashboard/homework' },
        { icon: CalendarDays, label: 'Timetable', subtitle: 'Weekly schedule', feature: 'timetable', href: '/dashboard/timetable' },
        { icon: Trophy, label: 'Exams', subtitle: 'Results & dates', feature: 'exam', href: '/dashboard/performance' },
        { icon: Wallet, label: 'Fees', subtitle: 'Pay school fees', feature: 'fees', href: '/dashboard/payments' },
        { icon: UserRound, label: 'My Profile', subtitle: 'Family details', feature: 'profile', href: '/dashboard/myprofile' },
    ],
};

const QuickAccess = ({ role = 'STUDENT' }) => {
    const { has } = useFeatures();
    // Only the features the admin has switched on for this school.
    const actions = (ACTIONS[String(role).toUpperCase()] || ACTIONS.STUDENT).filter((a) => has(featureForPath(a.href)));
    return (
        <section className="mb-8">
            <h2 className="mb-3 text-lg font-bold text-ink">Quick access</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {actions.map(({ icon: Icon, label, subtitle, feature, href }) => {
                    const a = ACCENT[FEATURE[feature]];
                    return (
                        <Link
                            key={label}
                            href={href}
                            className="flex h-[116px] flex-col justify-between rounded-2xl border border-line-strong bg-white p-3.5 transition-transform duration-150 hover:bg-surface-alt active:scale-[0.98]"
                        >
                            <span className={`flex h-[42px] w-[42px] items-center justify-center rounded-[13px] ${a.soft} ${a.main}`}>
                                <Icon size={19} strokeWidth={2} />
                            </span>
                            <span>
                                <span className="block truncate text-base font-medium leading-[21px] text-ink">{label}</span>
                                <span className="mt-px block truncate text-xs font-medium text-muted-ink">{subtitle}</span>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
};

export default QuickAccess;
