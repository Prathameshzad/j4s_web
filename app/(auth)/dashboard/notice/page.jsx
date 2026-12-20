'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Bell, Plus, Pencil, Trash2, Paperclip, FileText, Users, GraduationCap, RefreshCw, CalendarClock, Download } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import {
    Button,
    IconButton,
    SearchInput,
    Chip,
    IconTile,
    UserAvatar,
    SkeletonCard,
    Skeleton,
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogBody,
    ConfirmDialog,
} from '@/component/ui/CustomUI';
import { getMediaUrl } from '@/utils/media';
import { useCursorList } from '@/lib/useCursorList';
import Dishu, { DishuEmpty } from '@/components/Dishu';

const PAGE_SIZE = 15;
const NEW_FOR_MS = 48 * 60 * 60 * 1000;

const AUDIENCE = { STUDENTS: 'Students', PARENTS: 'Parents', TEACHERS: 'Teachers' };

// ── helpers ────────────────────────────────────────────────────────────────

const noticeDate = (n) => new Date(n.scheduledAt || n.createdAt);

const startOfDay = (d) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
};

/** "Today", "Yesterday", "Monday", or "12 March 2026" – the feed's day headings. */
const dayLabel = (date) => {
    const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return date.toLocaleDateString(undefined, { weekday: 'long' });
    return date.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'long',
        ...(date.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
    });
};

/** Short time for a card: "10:30 am" today, else "12 Mar". */
const shortWhen = (date) =>
    startOfDay(date).getTime() === startOfDay(new Date()).getTime()
        ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
        : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

const isImage = (f) => f?.type === 'IMAGE' || /\.(png|jpe?g|gif|webp|avif)$/i.test(f?.url || '');

const isEditable = (scheduledAt) => startOfDay(scheduledAt) >= startOfDay(new Date());

/** Groups an already-sorted list into [{ label, items }] by day. */
const groupByDay = (list) => {
    const groups = [];
    for (const n of list) {
        const label = dayLabel(noticeDate(n));
        const last = groups[groups.length - 1];
        if (last && last.label === label) last.items.push(n);
        else groups.push({ label, items: [n] });
    }
    return groups;
};

const useDebounced = (value, ms) => {
    const [v, setV] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setV(value), ms);
        return () => clearTimeout(t);
    }, [value, ms]);
    return v;
};

// ── small pieces ───────────────────────────────────────────────────────────

function AudienceChips({ notice, showAudience }) {
    const classes = notice.classes || [];
    return (
        <>
            {showAudience &&
                (notice.targetType || []).map((t) => (
                    <Chip key={t} icon={Users}>
                        {AUDIENCE[t] || t}
                    </Chip>
                ))}
            {classes.slice(0, 3).map((c) => (
                <Chip key={c.id} icon={GraduationCap}>
                    {[c.standard?.name, c.division?.name].filter(Boolean).join(' ') || c.name || 'Class'}
                </Chip>
            ))}
            {classes.length > 3 && <Chip>+{classes.length - 3} more</Chip>}
        </>
    );
}

// ── notice card ────────────────────────────────────────────────────────────

function NoticeCard({ notice, now, mine, canManage, onOpen, onEdit, onDelete }) {
    const date = noticeDate(notice);
    const isNew = now - date.getTime() < NEW_FOR_MS && date.getTime() <= now;
    const scheduled = date.getTime() > now;
    const files = notice.attachments || [];
    const cover = files.find(isImage);
    const fileCount = files.length - (cover ? 1 : 0);
    const senderName = notice.sender?.name || 'School';

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={onOpen}
            onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpen();
                }
            }}
            aria-label={`Open notice: ${notice.title}`}
            className="group relative rounded-2xl border border-line-strong bg-white p-5 cursor-pointer transition-[border-color,box-shadow,transform] duration-200 hover:border-ink/25 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-ink"
        >
            {isNew && <span className="absolute left-0 top-6 h-8 w-[3px] rounded-r-full bg-brand" aria-hidden="true" />}

            <header className="flex items-center gap-3">
                <UserAvatar name={senderName} />
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">{mine ? 'You' : senderName}</p>
                    <p className="text-[13px] text-muted-ink">
                        <time dateTime={date.toISOString()}>{shortWhen(date)}</time>
                    </p>
                </div>
                {scheduled ? (
                    <Chip icon={CalendarClock} tone="sun">
                        Scheduled
                    </Chip>
                ) : (
                    isNew && <Chip tone="orange">New</Chip>
                )}
                {canManage && (
                    <div className="flex items-center gap-0.5 -mr-1.5">
                        <IconButton
                            label="Edit notice"
                            icon={<Pencil size={15} />}
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit();
                            }}
                        />
                        <IconButton
                            label="Delete notice"
                            variant="danger-ghost"
                            icon={<Trash2 size={15} />}
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                        />
                    </div>
                )}
            </header>

            <h2 className="mt-4 text-[17px] leading-snug font-bold text-ink line-clamp-2">{notice.title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft line-clamp-3">{(notice.content || '').replace(/\s*\n+\s*/g, ' ')}</p>

            {cover && (
                <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface-alt">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={getMediaUrl(cover.thumbnailUrl || cover.url)}
                        alt=""
                        loading="lazy"
                        className="w-full max-h-64 object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                </div>
            )}

            {(fileCount > 0 || (notice.classes || []).length > 0 || mine) && (
                <footer className="mt-4 flex flex-wrap items-center gap-2">
                    <AudienceChips notice={notice} showAudience={mine} />
                    {fileCount > 0 && (
                        <Chip icon={Paperclip}>
                            {fileCount} {fileCount === 1 ? 'file' : 'files'}
                        </Chip>
                    )}
                </footer>
            )}
        </article>
    );
}

// ── reader (side sheet) ────────────────────────────────────────────────────

function NoticeReader({ notice, loadingFull, mine }) {
    const date = noticeDate(notice);
    const files = notice.attachments || [];
    const images = files.filter(isImage);
    const docs = files.filter((f) => !isImage(f));
    const senderName = notice.sender?.name || 'School';

    return (
        <>
            <DialogHeader icon={<IconTile icon={Bell} accent="orange" size="sm" />} className="border-b border-line !pb-4 items-center">
                <p className="text-sm font-medium text-muted-ink">Notice</p>
            </DialogHeader>
            <DialogBody className="pt-6">
                <div className="flex items-center gap-3">
                    <UserAvatar name={senderName} size={44} />
                    <div className="min-w-0">
                        <p className="text-[15px] font-bold text-ink truncate">{mine ? 'You' : senderName}</p>
                        <p className="text-[13px] text-muted-ink">
                            {date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                            {' · '}
                            {date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                        </p>
                    </div>
                </div>

                <DialogTitle className="mt-6 !text-2xl">{notice.title}</DialogTitle>

                {((notice.classes || []).length > 0 || mine) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        <AudienceChips notice={notice} showAudience={mine} />
                    </div>
                )}

                <div className="mt-6 text-[16px] leading-[1.7] text-ink-soft whitespace-pre-wrap break-words">
                    {notice.content}
                    {loadingFull && (
                        <span className="mt-3 block space-y-2" aria-label="Loading the full notice">
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-3 w-4/5" />
                        </span>
                    )}
                </div>

                {images.length > 0 && (
                    <div className={`mt-6 grid gap-3 ${images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {images.map((f) => (
                            <a key={f.id} href={getMediaUrl(f.url)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-line bg-surface-alt">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={getMediaUrl(f.thumbnailUrl || f.url)} alt={f.originalName || 'Attachment'} loading="lazy" className="w-full h-full max-h-80 object-cover" />
                            </a>
                        ))}
                    </div>
                )}

                {docs.length > 0 && (
                    <div className="mt-6">
                        <h3 className="text-sm font-bold text-ink mb-3">Attachments</h3>
                        <ul className="space-y-2">
                            {docs.map((f) => (
                                <li key={f.id}>
                                    <a
                                        href={getMediaUrl(f.url)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 rounded-xl border border-line-strong hover:border-ink/30 hover:bg-surface-alt transition-colors"
                                    >
                                        <IconTile icon={FileText} accent="sky" size="md" />
                                        <span className="flex-1 min-w-0">
                                            <span className="block text-sm font-medium text-ink truncate">{f.originalName || f.fileName || 'Document'}</span>
                                            {f.size ? <span className="block text-xs text-muted-ink">{(f.size / 1024 / 1024).toFixed(f.size > 1048576 ? 1 : 2)} MB</span> : null}
                                        </span>
                                        <Download size={16} className="text-muted-ink" aria-hidden="true" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </DialogBody>
        </>
    );
}

// ── page ───────────────────────────────────────────────────────────────────

export default function NoticePage() {
    const router = useRouter();
    const { token, selectedRole, selectedUserId } = useAuth();
    const [query, setQuery] = useState('');
    const search = useDebounced(query.trim(), 350);
    const [openNotice, setOpenNotice] = useState(null);
    const [loadingFull, setLoadingFull] = useState(false);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    // "New" / "Scheduled" are judged against when the page opened.
    const [now] = useState(() => Date.now());

    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    const headers = useCallback(
        () => ({
            Authorization: `Bearer ${token}`,
            'x-selected-role': selectedRole,
            'x-selected-user-id': selectedUserId || '',
        }),
        [token, selectedRole, selectedUserId]
    );

    const fetchPage = useCallback(
        async (cursor, signal) => {
            const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
            if (cursor) params.set('cursor', cursor);
            if (search) params.set('q', search);
            const res = await fetch(`${baseUrl}/notice?${params}`, { headers: headers(), signal });
            return res.json();
        },
        [baseUrl, headers, search]
    );

    const { items: notices, setItems, loading, loadingMore, error, hasMore, reload, sentinelRef } = useCursorList(
        fetchPage,
        [token, selectedRole, selectedUserId, search],
        { enabled: !!token }
    );

    const isStaff = selectedRole === 'STAFF';
    const isMine = (n) => !!n.senderId && n.senderId === selectedUserId;

    // The list carries a preview; fetch the whole notice only when it is opened.
    const open = async (n) => {
        setOpenNotice(n);
        if (!n.isTruncated) return;
        setLoadingFull(true);
        try {
            const res = await fetch(`${baseUrl}/notice/${n.id}`, { headers: headers() });
            const result = await res.json();
            if (result.success) setOpenNotice((cur) => (cur?.id === n.id ? { ...n, ...result.data, isTruncated: false } : cur));
        } catch {
            toast.error('Could not load the full notice');
        } finally {
            setLoadingFull(false);
        }
    };

    const confirmDelete = async () => {
        if (!toDelete) return;
        setDeleting(true);
        try {
            const res = await fetch(`${baseUrl}/notice/${toDelete.id}`, { method: 'DELETE', headers: headers() });
            const result = await res.json();
            if (!result.success) throw new Error(result.message);
            setItems((list) => list.filter((n) => n.id !== toDelete.id));
            toast.success('Notice deleted');
            setToDelete(null);
        } catch (e) {
            toast.error(e?.message || 'Failed to delete notice');
        } finally {
            setDeleting(false);
        }
    };

    const groups = groupByDay(notices);

    return (
        <div className="max-w-6xl mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center gap-5 justify-between">
                <div className="flex items-center gap-4">
                    <IconTile icon={Bell} accent="orange" size="lg" />
                    <div>
                        <h1 className="text-2xl sm:text-[28px] font-bold text-ink leading-tight">Notices</h1>
                        <p className="text-[15px] text-muted-ink">
                            {isStaff ? 'Announcements you sent and ones sent to you.' : 'Announcements from your school, newest first.'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <SearchInput value={query} onValueChange={setQuery} placeholder="Search notices" size="default" className="flex-1 md:w-72" />
                    {isStaff && (
                        <Button onClick={() => router.push('/dashboard/notice/add')} leftIcon={<Plus size={18} />} className="px-5">
                            <span className="hidden sm:inline">New notice</span>
                        </Button>
                    )}
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
                {/* Feed */}
                <section aria-label="Notices" aria-busy={loading || loadingMore}>
                    {loading ? (
                        <div className="space-y-4">
                            {[0, 1, 2].map((i) => (
                                <SkeletonCard key={i} />
                            ))}
                        </div>
                    ) : error && notices.length === 0 ? (
                        <div className="rounded-2xl border border-line-strong bg-white">
                            <DishuEmpty
                                title="Couldn't load notices"
                                message="Check your connection and try again."
                                action={
                                    <Button variant="outline" size="sm" onClick={reload} leftIcon={<RefreshCw size={15} />}>
                                        Try again
                                    </Button>
                                }
                            />
                        </div>
                    ) : notices.length === 0 ? (
                        <div className="rounded-2xl border border-line-strong bg-white">
                            <DishuEmpty
                                title={search ? 'No matching notices' : 'No notices yet'}
                                message={search ? `Nothing matches "${search}".` : 'Announcements from your school will show up here.'}
                                action={
                                    search ? (
                                        <Button variant="outline" size="sm" onClick={() => setQuery('')}>
                                            Clear search
                                        </Button>
                                    ) : undefined
                                }
                            />
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {groups.map((g) => (
                                <div key={g.label}>
                                    <h2 className="mb-3 text-sm font-bold text-muted-ink">{g.label}</h2>
                                    <div className="space-y-4">
                                        {g.items.map((n) => (
                                            <motion.div key={n.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                                                <NoticeCard
                                                    notice={n}
                                                    now={now}
                                                    mine={isMine(n)}
                                                    canManage={isStaff && isMine(n) && isEditable(noticeDate(n))}
                                                    onOpen={() => open(n)}
                                                    onEdit={() => router.push(`/dashboard/notice/${n.id}`)}
                                                    onDelete={() => setToDelete(n)}
                                                />
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* Infinite scroll */}
                            <div ref={sentinelRef} />
                            {loadingMore && <SkeletonCard />}
                            {error && notices.length > 0 && (
                                <div className="flex justify-center">
                                    <Button variant="outline" size="sm" onClick={reload} leftIcon={<RefreshCw size={15} />}>
                                        Couldn&apos;t load more. Retry
                                    </Button>
                                </div>
                            )}
                            {!hasMore && !loadingMore && !error && <p className="py-4 text-center text-sm text-muted-ink">You&apos;re all caught up</p>}
                        </div>
                    )}
                </section>

                {/* Side card */}
                <aside className="hidden lg:block sticky top-24">
                    <div className="rounded-2xl bg-brand-soft p-6 text-center">
                        <Dishu size={120} className="mx-auto" />
                        <p className="mt-2 text-[17px] font-bold text-ink">Never miss a notice</p>
                        <p className="mt-1 text-sm text-ink-soft leading-relaxed">New announcements land at the top of this list and in your notifications.</p>
                    </div>
                    <div className="mt-4 rounded-2xl border border-line-strong bg-white p-5 space-y-3">
                        <p className="text-sm font-bold text-ink">Reading tips</p>
                        <p className="text-sm text-muted-ink leading-relaxed">
                            Open a notice to read it in full and download its attachments. Use search to find older notices.
                        </p>
                    </div>
                </aside>
            </div>

            <Dialog open={!!openNotice} onOpenChange={(o) => !o && setOpenNotice(null)} variant="sheet" size="md">
                {openNotice && <NoticeReader notice={openNotice} loadingFull={loadingFull && openNotice.isTruncated} mine={isMine(openNotice)} />}
            </Dialog>

            <ConfirmDialog
                open={!!toDelete}
                onOpenChange={(o) => !o && setToDelete(null)}
                title="Delete this notice?"
                message="Everyone it was sent to will stop seeing it. This can't be undone."
                confirmLabel="Delete"
                loading={deleting}
                onConfirm={confirmDelete}
            />
        </div>
    );
}
