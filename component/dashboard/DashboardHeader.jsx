'use client';

import React from 'react';
import { useAuth } from '../../app/context/AuthContext';
import { motion } from 'framer-motion';
import Dishu from '@/components/Dishu';

const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
};

/** Orange welcome card with Dishu – mirrors the mobile HomeHeader. */
const DashboardHeader = () => {
    const { displayName } = useAuth();
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative mb-8 overflow-hidden rounded-2xl bg-brand px-6 py-5 sm:px-8"
        >
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute right-24 -bottom-20 h-40 w-40 rounded-full bg-brand-deep/30" />
            <div className="relative flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-white/85">{greeting()},</p>
                    <h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {displayName || 'there'}
                    </h1>
                    <p className="mt-2 text-xs font-medium text-white/80">{today}</p>
                </div>
                <Dishu size={104} className="-my-3 hidden sm:block" />
            </div>
        </motion.div>
    );
};

export default DashboardHeader;
