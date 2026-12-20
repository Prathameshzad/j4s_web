'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, Clock, ArrowUpRight, Megaphone, Calendar, FileText, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge, Dialog, DialogHeader, DialogTitle, DialogBody, IconTile } from '@/component/ui/CustomUI';
import { DishuEmpty } from '@/components/Dishu';

// 'GENERAL NOTICE' -> 'General notice' (sentence case for labels and pills)
const formatCategory = (value) => {
    const str = [value].flat().filter(Boolean).join(', ').replace(/_/g, ' ').toLowerCase();
    return str.charAt(0).toUpperCase() + str.slice(1);
};

// showOwl=false when another empty-state owl may already be visible in the same view (one owl per view).
const RecentNotices = ({ notices = [], showOwl = true }) => {
    const [selectedNotice, setSelectedNotice] = useState(null);

    // Group notices dynamically by relative week intervals
    const groups = {
        'This Week': [],
        'Last Week': [],
        'Earlier': []
    };

    notices.forEach(notice => {
        try {
            const dateVal = notice.createdAt || notice.scheduledAt;
            if (!dateVal) {
                groups['This Week'].push(notice);
                return;
            }
            const date = new Date(dateVal);
            if (isNaN(date.getTime())) {
                groups['This Week'].push(notice);
                return;
            }
            const diffInMs = new Date().getTime() - date.getTime();
            const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
            if (diffInDays < 7) {
                groups['This Week'].push(notice);
            } else if (diffInDays < 14) {
                groups['Last Week'].push(notice);
            } else {
                groups['Earlier'].push(notice);
            }
        } catch {
            groups['This Week'].push(notice);
        }
    });

    const hasAnyNotices = notices && notices.length > 0;

    return (
        <div className="bg-white rounded-2xl border border-line-strong overflow-hidden h-full flex flex-col max-h-[500px]">
            <div className="p-5 border-b border-line flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <IconTile icon={Bell} accent="orange" size="sm" />
                    <div>
                        <h3 className="text-base font-bold text-ink">Recent notices</h3>
                    </div>
                </div>
                <Link href="/dashboard/notice" className="text-sm font-bold text-brand hover:underline">
                    View all
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar">
                {hasAnyNotices ? (
                    <div>
                        {Object.entries(groups).map(([groupName, groupItems]) => {
                            if (groupItems.length === 0) return null;
                            return (
                                <div key={groupName}>
                                    <div className="px-5 py-2 bg-surface-alt text-xs font-bold text-muted-ink border-b border-line">
                                        {formatCategory(groupName)}
                                    </div>
                                    <div className="divide-y divide-line">
                                        {groupItems.map((notice, idx) => {
                                            const timeStr = notice.date || (notice.createdAt ? new Date(notice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent');
                                            return (
                                                <motion.div
                                                    key={notice.id || idx}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    transition={{ delay: idx * 0.03 }}
                                                    onClick={() => setSelectedNotice(notice)}
                                                    className="px-5 py-4 hover:bg-surface-alt transition-colors cursor-pointer group"
                                                >
                                                    <div className="space-y-1.5">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant="neutral">
                                                                    {formatCategory(notice.category || notice.targetType || 'GENERAL')}
                                                                </Badge>
                                                                <span className="text-xs text-faint flex items-center gap-1">
                                                                    <Clock size={12} />
                                                                    {timeStr}
                                                                </span>
                                                            </div>
                                                            <div className="text-faint group-hover:text-brand transition-colors">
                                                                <ArrowUpRight size={14} />
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-bold text-ink group-hover:text-brand transition-colors line-clamp-1 leading-snug">
                                                                {notice.title}
                                                            </h4>
                                                            <p className="text-[13px] text-muted-ink line-clamp-2 leading-relaxed mt-1">
                                                                {notice.content}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <DishuEmpty
                        size={72}
                        title="No notices yet"
                        message="All clear for now. New notices will show up here."
                    />
                )}
            </div>

            {/* Notice Details Dialog */}
            <Dialog open={!!selectedNotice} onOpenChange={(open) => !open && setSelectedNotice(null)} size="md">
                {selectedNotice && (
                    <>
                        <DialogHeader icon={<IconTile icon={Megaphone} accent="orange" size="lg" />} className="border-b border-line">
                            <div className="flex flex-wrap gap-2 mb-2">
                                <Badge variant="primary" className="whitespace-nowrap">
                                    {formatCategory(selectedNotice.category || selectedNotice.targetType || 'GENERAL NOTICE')}
                                </Badge>
                            </div>
                            <DialogTitle>
                                {selectedNotice.title}
                            </DialogTitle>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 pt-4 border-t border-line">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-faint" />
                                    <span className="text-sm font-medium text-ink-soft">
                                        {selectedNotice.date || (selectedNotice.createdAt ? new Date(selectedNotice.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Recent')}
                                    </span>
                                </div>
                                {selectedNotice.sender && (
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-faint" />
                                        <span className="text-sm font-medium text-ink-soft">
                                            {selectedNotice.sender.name || 'Admin'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </DialogHeader>

                        <DialogBody className="pt-6 no-scrollbar">
                            <div className="space-y-6">
                                <div className="text-[15px] text-ink-soft leading-relaxed whitespace-pre-wrap">
                                    {selectedNotice.content}
                                </div>

                                {selectedNotice.attachments && selectedNotice.attachments.length > 0 && (
                                    <div className="pt-5 mt-5 border-t border-line">
                                        <h4 className="text-[13px] font-bold text-ink-soft mb-3">Attachments</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {selectedNotice.attachments.map(file => (
                                                <a 
                                                    key={file.id} 
                                                    href={file.url} 
                                                    target="_blank" 
                                                    rel="noreferrer"
                                                    className="flex items-center gap-3 p-3 bg-white rounded-xl hover:bg-surface-alt transition-colors border border-line-strong group"
                                                >
                                                    <IconTile icon={FileText} accent="orange" size="sm" />
                                                    <span className="text-sm font-medium text-ink truncate pr-2">
                                                        {file.originalName || 'Document'}
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </DialogBody>
                    </>
                )}
            </Dialog>
        </div>
    );
};

export default RecentNotices;
