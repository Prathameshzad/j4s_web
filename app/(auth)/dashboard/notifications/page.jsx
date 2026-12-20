'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/context/NotificationContext';
import { Card, Button } from '@/component/ui/CustomUI';
import { DishuEmpty } from '@/components/Dishu';
import { Bell, MessageSquare, FileText, Calendar, CheckCircle, Info, Clock, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, subDays, isAfter } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationsPage() {
    const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();
    const router = useRouter();

    const getIcon = (type) => {
        switch (type) {
            case 'CHAT': return <MessageSquare className="h-5 w-5 text-sky" />;
            case 'HOMEWORK': return <FileText className="h-5 w-5 text-brand" />;
            case 'LEAVE': return <Calendar className="h-5 w-5 text-grape" />;
            case 'NOTICE': return <Bell className="h-5 w-5 text-sun" />;
            case 'ATTENDANCE': return <CheckCircle className="h-5 w-5 text-mint" />;
            default: return <Info className="h-5 w-5 text-faint" />;
        }
    };

    const handleNotificationClick = (n) => {
        markAsRead(n.id);
        
        // Route based on type
        if (n.type === 'CHAT' || n.type === 'MESSAGE') {
            const roomId = n.data?.roomId || n.metadata?.roomId;
            if (roomId) {
                router.push(`/dashboard/chat?roomId=${roomId}`);
            } else {
                router.push('/dashboard/chat');
            }
        } else if (n.type === 'HOMEWORK') {
            const homeworkId = n.data?.homeworkId || n.metadata?.homeworkId;
            if (homeworkId) {
                router.push(`/dashboard/homework/${homeworkId}`);
            } else {
                router.push('/dashboard/homework');
            }
        } else if (n.type === 'NOTICE') {
            router.push('/dashboard/notice');
        } else if (n.type === 'LEAVE') {
            router.push('/dashboard/leave');
        } else if (n.type === 'ATTENDANCE') {
            router.push('/dashboard/attendance');
        } else if (n.type === 'TIMETABLE') {
            router.push('/dashboard/timetable');
        }
    };

    const filteredNotifications = useMemo(() => {
        if (!notifications) return [];
        const thirtyDaysAgo = subDays(new Date(), 30);
        return notifications.filter(n => isAfter(new Date(n.createdAt), thirtyDaysAgo));
    }, [notifications]);

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-20 px-4">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                            <Bell size={22} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Notification history</h1>
                    </div>
                    <p className="text-sm text-muted-ink">
                        Showing notifications from the last 30 days.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <Button
                        onClick={markAllAsRead}
                        variant="soft"
                    >
                        <CheckCircle className="w-5 h-5" />
                        Mark all as read
                    </Button>
                )}
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
                <AnimatePresence mode='popLayout'>
                    {filteredNotifications.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full"
                        >
                            <Card>
                                <DishuEmpty
                                    title="No recent notifications"
                                    message="You're all caught up! New updates will show up here."
                                />
                            </Card>
                        </motion.div>
                    ) : (
                        filteredNotifications.map((n, index) => (
                            <motion.div
                                key={n.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2, delay: Math.min(index * 0.05, 0.5) }}
                            >
                                <Card 
                                    onClick={() => handleNotificationClick(n)}
                                    className={`group cursor-pointer rounded-2xl overflow-hidden transition-colors duration-200 ${!n.isRead ? 'bg-brand-soft border-brand-tint' : 'bg-white border-line hover:border-line-strong'}`}
                                >
                                    <div className="p-5 flex items-start gap-4 sm:gap-6">
                                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${!n.isRead ? 'bg-white' : 'bg-surface-alt'}`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 mb-2">
                                                <h3 className={`text-base font-bold truncate ${!n.isRead ? 'text-ink' : 'text-ink-soft'}`}>
                                                    {n.title}
                                                </h3>
                                                <div className="flex items-center gap-1.5 shrink-0">
                                                    <Clock size={12} className={!n.isRead ? 'text-brand-deep' : 'text-faint'} />
                                                    <span className={`text-[11px] font-bold ${!n.isRead ? 'text-brand-deep' : 'text-faint'}`}>
                                                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className={`text-sm leading-relaxed ${!n.isRead ? 'text-ink-soft font-medium' : 'text-muted-ink'}`}>
                                                {n.body}
                                            </p>
                                        </div>
                                        <div className="shrink-0 flex items-center justify-center self-center sm:self-start h-full sm:pt-2">
                                            {!n.isRead ? (
                                                <div className="w-2.5 h-2.5 rounded-full bg-brand" />
                                            ) : (
                                                <ChevronRight className="w-5 h-5 text-faint transition-colors group-hover:text-ink-soft" />
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
