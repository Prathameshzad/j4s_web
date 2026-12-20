'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import TeacherDashboard from '../../../component/layout/TeacherDashboard';
import StudentDashboard from '../../../component/layout/StudentDashboard';
import ParentDashboard from '../../../component/layout/ParentDashboard';
import { Button, LoadingState } from '@/component/ui/CustomUI';
import { DishuEmpty } from '@/components/Dishu';

const DashboardPage = () => {
    const { token, selectedProfile, selectedChild } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const loadDashboard = useCallback(async () => {
        const role = selectedProfile.role.toLowerCase();
        // Teachers are STAFF in the API
        const type = role === 'teacher' ? 'staff' : role;
        const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/dashboard/${type}`);
        url.searchParams.append(`${type}Id`, selectedProfile.profileId || selectedProfile.userId);

        const res = await fetch(url.toString(), { headers: { 'Authorization': `Bearer ${token}` } });
        const result = await res.json();
        if (!result.success) throw new Error(result.message);
        return result.data;
    }, [token, selectedProfile]);

    useEffect(() => {
        if (!token || !selectedProfile) return;
        // When the profile is switched, an answer for the previous one must not be shown.
        let current = true;
        const open = async () => {
            setLoading(true);
            setFailed(false);
            try {
                const data = await loadDashboard();
                if (current) setStats(data);
            } catch (err) {
                console.error('Failed to load the dashboard', err);
                if (current) setFailed(true);
            } finally {
                if (current) setLoading(false);
            }
        };
        open();
        return () => { current = false; };
    }, [token, selectedProfile, loadDashboard, attempt]);

    // Update the figures in place, without going back to the loading screen.
    const refresh = () => loadDashboard().then(setStats).catch((err) => console.error('Failed to refresh the dashboard', err));

    if (loading) return <LoadingState message="Loading your dashboard" className="min-h-[60vh]" />;

    if (failed || !stats) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center">
                <DishuEmpty title="Could not load your dashboard" message="Check your connection and try again." />
                <Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
            </div>
        );
    }

    const renderDashboard = () => {
        const role = selectedProfile?.role?.toLowerCase();
        switch (role) {
            case 'teacher':
            case 'staff':
                return <TeacherDashboard stats={stats} />;
            case 'student':
                return <StudentDashboard stats={stats} />;
            case 'parent':
                const activeKey = selectedChild?.id || selectedChild?.studentId || 'parent-dashboard';
                return <ParentDashboard key={activeKey} stats={stats} onRefresh={refresh} />;
            default:
                return null;
        }
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div 
                key={selectedProfile?.profileId || 'dashboard'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10"
            >
                {renderDashboard()}
            </motion.div>
        </AnimatePresence>
    );
};

export default DashboardPage;
