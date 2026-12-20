'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
    GraduationCap,
    Calendar,
    Bell,
    FileText,
    TrendingUp
} from 'lucide-react';

/** White stat tile with a tinted icon chip (design-system → StatsCard). */
const StatsCard = ({ title, value, icon: Icon, textColor, bgClass, index, trend }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
            duration: 0.4,
            delay: index * 0.05,
            ease: "easeOut"
        }}
        className="h-full"
    >
        <div className="bg-white p-4 rounded-2xl border border-line-strong flex flex-col justify-between h-full">
            <div className="flex justify-between items-start mb-4">
                <div className={`w-[42px] h-[42px] rounded-[13px] flex items-center justify-center ${bgClass} ${textColor}`}>
                    {Icon && <Icon size={20} />}
                </div>
            </div>

            <div className="space-y-0.5">
                <p className="text-sm font-medium text-muted-ink leading-none mb-2">
                    {title}
                </p>
                <h2 className="text-[28px] font-bold text-ink leading-none tracking-[-0.5px]">
                    {value}
                </h2>
                {trend && (
                    <div className="pt-3 flex items-center gap-1.5 border-t border-line mt-3">
                        <TrendingUp size={12} className="text-mint" />
                        <p className="text-xs font-medium text-muted-ink">
                            {trend}
                        </p>
                    </div>
                )}
            </div>
        </div>
    </motion.div>
);

const tone = {
    brand: { textColor: 'text-brand', bgClass: 'bg-brand-soft' },
    berry: { textColor: 'text-berry', bgClass: 'bg-berry-soft' },
    mint: { textColor: 'text-mint', bgClass: 'bg-mint-soft' },
    sun: { textColor: 'text-sun', bgClass: 'bg-sun-soft' },
};

/** Figures for one student: shown to the student, and to a parent for the selected child. */
const StatsGrid = ({ stats = {} }) => {
    const hasAttendance = stats.attendancePercentage !== null && stats.attendancePercentage !== undefined;
    const displayStats = [
        {
            title: 'Attendance',
            value: hasAttendance ? `${stats.attendancePercentage}%` : '–',
            icon: Calendar,
            ...tone.berry,
            trend: hasAttendance ? 'Last 30 days' : 'Not marked in the last 30 days',
        },
        { title: "Today's classes", value: stats.todayClasses ?? 0, icon: GraduationCap, ...tone.mint, trend: 'From the timetable' },
        { title: 'Pending homework', value: stats.pendingHomework ?? 0, icon: FileText, ...tone.sun, trend: 'Not submitted yet' },
        { title: 'New notices', value: stats.newNotices ?? 0, icon: Bell, ...tone.brand, trend: 'Last 7 days' },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {displayStats.map((stat, idx) => (
                <StatsCard key={idx} index={idx} {...stat} />
            ))}
        </div>
    );
};

export default StatsGrid;
