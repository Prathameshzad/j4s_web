'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowDown,
    CheckCheck,
    ChevronLeft,
    Download,
    ExternalLink,
    FileText,
    Image as ImageIcon,
    Loader2,
    MessagesSquare,
    Paperclip,
    Pencil,
    Reply,
    Send,
    Smile,
    Video,
    Volume2,
    X,
} from 'lucide-react';
import { useChat } from '@/app/context/ChatContext';
import { useAuth } from '@/app/context/AuthContext';
import { getMediaUrl } from '@/utils/media';
import { Button, IconButton, SearchInput, Textarea, Chip, IconTile, UserAvatar, Skeleton, Spinner, Dialog, DialogHeader, DialogTitle } from '@/component/ui/CustomUI';
import { ACCENT, accentFor, subjectAccent } from '@/lib/theme';
import Dishu, { DishuEmpty } from '@/components/Dishu';

// ── helpers ────────────────────────────────────────────────────────────────

const EMOJIS = ['😀', '😄', '😂', '😊', '😍', '🥰', '😉', '😎', '🤩', '🥳', '🤔', '😅', '🙏', '👍', '👏', '🙌', '💪', '🎉', '✅', '⭐', '🔥', '❤️', '📚', '✏️', '📝', '📅', '⏰', '🏫', '🎓', '👋', '😢', '😮'];

const ROOM_KIND = { SUBJECT: 'Subject group', CLASS: 'Class group', PARENT_TEACHER: 'Parents & teachers' };

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

const dayLabel = (d) => {
    const date = new Date(d);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (sameDay(date, today)) return 'Today';
    if (sameDay(date, yesterday)) return 'Yesterday';
    return date.toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        ...(date.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
    });
};

const timeOf = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** Room-list time: clock today, weekday this week, else date. */
const listTime = (d) => {
    if (!d) return '';
    const date = new Date(d);
    if (sameDay(date, new Date())) return timeOf(date);
    const days = (Date.now() - date.getTime()) / 86400000;
    if (days < 7) return date.toLocaleDateString(undefined, { weekday: 'short' });
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

const previewText = (content, type) => {
    if (type === 'IMAGE' || /\.(jpe?g|gif|png|webp)$/i.test(content || '')) return { icon: ImageIcon, text: 'Photo' };
    if (type === 'VIDEO' || /\.(mp4|mkv|avi|mov)$/i.test(content || '')) return { icon: Video, text: 'Video' };
    if (type === 'AUDIO') return { icon: Volume2, text: 'Audio' };
    if (type === 'FILE' || /\.(pdf|docx?|txt)$/i.test(content || '')) return { icon: FileText, text: 'File' };
    return { icon: null, text: content || 'No messages yet' };
};

/** "Class 7 A - Mathematics" → "Mathematics": the part that tells rooms apart. */
const roomKey = (name = '') => name.split(' - ').pop().trim() || name;

/** First name without an honorific ("Mrs. Kavita Rao" → "Kavita"). */
const firstName = (name = '') => name.replace(/^(mr|mrs|ms|miss|dr|prof)\.?\s+/i, '').split(' ')[0];

/** Messages from the same sender within 5 minutes share one header. */
const GROUP_GAP_MS = 5 * 60 * 1000;

/** Room avatars use the subject's colour and initial; people use their name's. */
function RoomAvatar({ name, size = 44 }) {
    return <UserAvatar name={roomKey(name)} accent={subjectAccent(roomKey(name))} size={size} shape="tile" />;
}

// ── room list ──────────────────────────────────────────────────────────────

function RoomRow({ room, active, onClick }) {
    const name = room.displayName || room.name || 'Group chat';
    const unread = room.unreadCount > 0 && !active;
    const p = previewText(room.lastMessage, room.lastMessageType);
    const Icon = p.icon;
    return (
        <button
            type="button"
            onClick={onClick}
            aria-current={active ? 'true' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl text-left transition-colors ${active ? 'bg-surface-alt' : 'hover:bg-surface-alt/70'}`}
        >
            <RoomAvatar name={name} />
            <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                    <span className={`flex-1 truncate text-[15px] ${unread ? 'font-bold text-ink' : 'font-medium text-ink'}`}>{name}</span>
                    <span className={`shrink-0 text-xs ${unread ? 'text-brand-text font-bold' : 'text-muted-ink'}`}>{listTime(room.lastMessageTime)}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-2">
                    <p className={`flex-1 min-w-0 truncate text-[13px] flex items-center gap-1 ${unread ? 'text-ink' : 'text-muted-ink'}`}>
                        {room.lastMessageSender && p.text !== 'No messages yet' && <span className="font-medium shrink-0">{firstName(room.lastMessageSender)}:</span>}
                        {Icon && <Icon size={13} className="shrink-0" />}
                        <span className="truncate">{p.text}</span>
                    </p>
                    {unread && (
                        <span className="shrink-0 h-5 min-w-5 px-1.5 rounded-full bg-brand text-white text-[11px] font-bold flex items-center justify-center">
                            {room.unreadCount > 99 ? '99+' : room.unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </button>
    );
}

// ── message bubble ─────────────────────────────────────────────────────────

function MessageBody({ msg, isMe, onImage }) {
    const url = getMediaUrl(msg.content);
    if (msg.type === 'IMAGE') {
        return (
            <button type="button" onClick={() => onImage(url)} className="block overflow-hidden rounded-xl -mx-1.5 -my-1" aria-label="Open photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="Shared photo" loading="lazy" className="max-h-72 w-auto max-w-full object-cover hover:opacity-95 transition-opacity" />
            </button>
        );
    }
    if (msg.type === 'VIDEO') {
        return <video src={url} controls preload="metadata" className="max-h-72 max-w-full rounded-xl -mx-1.5 -my-1" />;
    }
    if (msg.type === 'FILE' || msg.type === 'AUDIO') {
        const fileName = decodeURIComponent((msg.content || '').split('/').pop() || 'Attachment');
        return (
            <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 -mx-1 py-0.5 ${isMe ? 'text-white' : 'text-ink'}`}
            >
                <span className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${isMe ? 'bg-white/20' : 'bg-sky-soft text-sky'}`}>
                    {msg.type === 'AUDIO' ? <Volume2 size={18} /> : <FileText size={18} />}
                </span>
                <span className="min-w-0">
                    <span className="block text-sm font-medium truncate max-w-[200px]">{fileName}</span>
                    <span className={`block text-xs ${isMe ? 'text-white/80' : 'text-muted-ink'}`}>Tap to open</span>
                </span>
            </a>
        );
    }
    return <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>;
}

function Bubble({ msg, isMe, first, last, showName, onReply, onEdit, onImage }) {
    const media = msg.type === 'IMAGE' || msg.type === 'VIDEO';
    const name = msg.sender?.name || 'Someone';
    const shape = isMe
        ? `rounded-[20px] rounded-br-md ${first ? '' : 'rounded-tr-md'}`
        : `rounded-[20px] rounded-bl-md ${first ? '' : 'rounded-tl-md'}`;

    return (
        <div className={`group flex items-end gap-2 ${isMe ? 'flex-row-reverse' : ''} ${first ? 'mt-3' : 'mt-0.5'}`}>
            {!isMe && <div className="w-8 shrink-0">{last && <UserAvatar name={name} size={32} />}</div>}

            <div className={`flex flex-col max-w-[78%] sm:max-w-[65%] ${isMe ? 'items-end' : 'items-start'}`}>
                {showName && first && !isMe && <span className={`mb-1 ml-3 text-xs font-bold ${ACCENT[accentFor(name)].text}`}>{name}</span>}

                <div className={`flex items-center gap-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <div
                        className={`relative ${media ? 'p-1.5' : 'px-4 py-2.5'} ${shape} ${
                            isMe ? 'bg-brand text-white' : 'bg-white text-ink border border-line shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                        }`}
                    >
                        {msg.replyTo && (
                            <div className={`mb-2 ${media ? 'mx-2 mt-1' : '-mx-1'} rounded-xl px-3 py-2 border-l-[3px] ${isMe ? 'bg-white/15 border-white/70' : 'bg-surface-alt border-brand'}`}>
                                <p className={`text-xs font-bold ${isMe ? 'text-white' : 'text-brand-text'}`}>{msg.replyTo.sender?.name || 'Message'}</p>
                                <p className={`text-xs truncate max-w-[240px] ${isMe ? 'text-white/85' : 'text-muted-ink'}`}>
                                    {previewText(msg.replyTo.content, msg.replyTo.type).text}
                                </p>
                            </div>
                        )}
                        <MessageBody msg={msg} isMe={isMe} onImage={onImage} />
                    </div>

                    {/* Hover actions */}
                    <div className="flex items-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <IconButton label="Reply" size="sm" icon={<Reply size={15} />} onClick={onReply} className="hover:!bg-white" />
                        {isMe && msg.type === 'TEXT' && <IconButton label="Edit message" size="sm" icon={<Pencil size={14} />} onClick={onEdit} className="hover:!bg-white" />}
                    </div>
                </div>

                {last && (
                    <span className={`mt-1 flex items-center gap-1 text-[11px] text-muted-ink ${isMe ? 'mr-1' : 'ml-3'}`}>
                        {msg.isEdited && <span>Edited ·</span>}
                        {timeOf(msg.createdAt)}
                        {isMe && <CheckCheck size={13} className="text-brand" />}
                    </span>
                )}
            </div>
        </div>
    );
}

// ── page ───────────────────────────────────────────────────────────────────

export default function ChatPage() {
    const { rooms, roomsLoading, messages, messageMeta, loadOlderMessages, sendMessage, editMessage, setActiveRoomId, markRoomAsRead, connected } = useChat();
    const { user, token, selectedUserId } = useAuth();
    const myId = selectedUserId || user?.id;

    const [selectedRoomId, setSelectedRoomId] = useState(null);
    const [input, setInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showEmoji, setShowEmoji] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [replyingTo, setReplyingTo] = useState(null);
    const [editingMessage, setEditingMessage] = useState(null);
    const [viewerUrl, setViewerUrl] = useState('');
    const [showJump, setShowJump] = useState(false);

    const scrollerRef = useRef(null);
    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);
    const topSentinelRef = useRef(null);
    const prevScrollHeight = useRef(null);
    const stickToBottom = useRef(true);
    const lastCountRef = useRef(0);

    const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || null;
    const roomMessages = useMemo(() => (selectedRoomId ? messages[selectedRoomId] || [] : []), [messages, selectedRoomId]);
    const meta = (selectedRoomId && messageMeta[selectedRoomId]) || {};
    // Divider position is fixed when the room opens, so it doesn't jump after markRoomAsRead.
    const [lastReadAt, setLastReadAt] = useState(0);

    const openRoom = (room) => {
        setSelectedRoomId(room.id);
        setLastReadAt(room.unreadCount > 0 ? new Date(room.lastReadAt || 0).getTime() : Infinity);
        setReplyingTo(null);
        setEditingMessage(null);
        setInput('');
        stickToBottom.current = true;
        lastCountRef.current = 0;
    };

    useEffect(() => {
        setActiveRoomId(selectedRoomId);
        if (selectedRoomId) markRoomAsRead(selectedRoomId);
    }, [selectedRoomId, setActiveRoomId, markRoomAsRead]);

    useEffect(() => () => setActiveRoomId(null), [setActiveRoomId]);

    // Keep the view anchored: after older messages are prepended keep the same message in
    // view; when new ones arrive at the bottom follow them only if already at the bottom.
    useLayoutEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const grewAtTop = prevScrollHeight.current !== null;
        if (grewAtTop) {
            el.scrollTop += el.scrollHeight - prevScrollHeight.current;
            prevScrollHeight.current = null;
        } else if (roomMessages.length !== lastCountRef.current) {
            const newest = roomMessages[roomMessages.length - 1];
            const mine = newest && (newest.senderId === myId || newest.sender?.id === myId);
            if (stickToBottom.current || mine || lastCountRef.current === 0) el.scrollTop = el.scrollHeight;
        }
        lastCountRef.current = roomMessages.length;
    }, [roomMessages, myId]);

    // Older page when the top sentinel shows.
    useEffect(() => {
        const node = topSentinelRef.current;
        const root = scrollerRef.current;
        if (!node || !root || !meta.hasMore || meta.loading) return undefined;
        const io = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && !meta.loadingOlder) {
                    prevScrollHeight.current = root.scrollHeight;
                    loadOlderMessages(selectedRoomId);
                }
            },
            { root, rootMargin: '200px 0px 0px 0px' }
        );
        io.observe(node);
        return () => io.disconnect();
    }, [meta.hasMore, meta.loading, meta.loadingOlder, selectedRoomId, loadOlderMessages]);

    const onScroll = () => {
        const el = scrollerRef.current;
        if (!el) return;
        const fromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        stickToBottom.current = fromBottom < 120;
        setShowJump(fromBottom > 400);
    };

    const jumpToBottom = () => {
        const el = scrollerRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    };

    const handleSend = (e) => {
        e?.preventDefault();
        const text = input.trim();
        if (!text || !selectedRoom) return;
        if (editingMessage) {
            editMessage(editingMessage.id, text);
            setEditingMessage(null);
        } else {
            if (!sendMessage(selectedRoom.id, text, replyingTo?.id)) return;
            setReplyingTo(null);
        }
        setInput('');
        setShowEmoji(false);
        stickToBottom.current = true;
    };

    const handleFileUpload = async (e) => {
        const files = e.target.files;
        if (!files?.length || !selectedRoom) return;
        setIsUploading(true);
        const formData = new FormData();
        Array.from(files).forEach((f) => formData.append('files', f));
        formData.append('moduleName', 'chat');
        try {
            const baseUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace('/api/web', '');
            const res = await fetch(`${baseUrl}/api/app/media/upload`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData });
            const data = await res.json();
            if (data.success) {
                data.data.forEach((m) => sendMessage(selectedRoom.id, m.url, replyingTo?.id, m.type));
                setReplyingTo(null);
            }
        } catch (err) {
            console.error('Error uploading media:', err);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const closeViewer = useCallback(() => setViewerUrl(''), []);

    const sortedRooms = useMemo(
        () => [...rooms].sort((a, b) => new Date(b.lastMessageTime || 0).getTime() - new Date(a.lastMessageTime || 0).getTime()),
        [rooms]
    );
    const filteredRooms = sortedRooms.filter((r) => (r.displayName || r.name || '').toLowerCase().includes(searchQuery.toLowerCase()));
    const totalUnread = rooms.reduce((n, r) => n + (r.unreadCount || 0), 0);
    const isGroup = selectedRoom?.type !== 'DIRECT';

    return (
        <div className="flex h-[calc(100dvh-140px)] min-h-[520px] overflow-hidden rounded-2xl border border-line-strong bg-white">
            {/* ── Room list ── */}
            <aside className={`w-full md:w-[340px] lg:w-[380px] shrink-0 flex flex-col min-h-0 border-r border-line ${selectedRoom ? 'hidden md:flex' : 'flex'}`}>
                <div className="px-5 pt-5 pb-3 shrink-0">
                    <div className="flex items-center gap-3 mb-4">
                        <IconTile icon={MessagesSquare} accent="sky" size="sm" />
                        <h1 className="flex-1 text-[22px] font-bold text-ink">Chats</h1>
                        {totalUnread > 0 && (
                            <Chip tone="orange">{totalUnread} unread</Chip>
                        )}
                    </div>
                    <SearchInput value={searchQuery} onValueChange={setSearchQuery} placeholder="Search chats" />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 pb-3">
                    {roomsLoading && rooms.length === 0 ? (
                        <div className="space-y-1 px-1" aria-hidden="true">
                            {[0, 1, 2, 3, 4].map((i) => (
                                <div key={i} className="flex items-center gap-3 px-3 py-3">
                                    <Skeleton className="h-11 w-11 rounded-[30%]" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-3 w-2/3" />
                                        <Skeleton className="h-3 w-1/2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredRooms.length === 0 ? (
                        <DishuEmpty
                            size={80}
                            title={searchQuery ? 'No chats match' : 'No chats yet'}
                            message={searchQuery ? 'Try a different name.' : 'Your class and teacher conversations will show up here.'}
                        />
                    ) : (
                        filteredRooms.map((room) => <RoomRow key={room.id} room={room} active={room.id === selectedRoomId} onClick={() => openRoom(room)} />)
                    )}
                </div>
            </aside>

            {/* ── Conversation ── */}
            <section className={`flex-1 min-w-0 min-h-0 flex flex-col ${selectedRoom ? 'flex' : 'hidden md:flex'}`}>
                {selectedRoom ? (
                    <>
                        <header className="h-[68px] shrink-0 flex items-center gap-3 px-4 sm:px-5 border-b border-line">
                            <IconButton label="Back to chats" variant="ghost" icon={<ChevronLeft size={22} />} onClick={() => setSelectedRoomId(null)} className="md:hidden -ml-2" />
                            <RoomAvatar name={selectedRoom.displayName || selectedRoom.name} size={40} />
                            <div className="min-w-0 flex-1">
                                <p className="text-[15px] font-bold text-ink truncate">{selectedRoom.displayName || selectedRoom.name}</p>
                                <p className="text-xs text-muted-ink">{ROOM_KIND[selectedRoom.type] || 'Group chat'}</p>
                            </div>
                            {!connected && (
                                <Chip tone="sun" icon={Loader2} className="[&>svg]:animate-spin">
                                    Reconnecting
                                </Chip>
                            )}
                        </header>

                        <div className="relative flex-1 min-h-0">
                            <div
                                ref={scrollerRef}
                                onScroll={onScroll}
                                className="absolute inset-0 overflow-y-auto overscroll-contain px-3 sm:px-6 py-4 bg-[#FAF8F6] [background-image:radial-gradient(rgba(232,112,42,0.07)_1px,transparent_1px)] [background-size:18px_18px]"
                                aria-live="polite"
                            >
                                <div ref={topSentinelRef} className="h-px" />
                                {meta.loadingOlder && (
                                    <div className="flex justify-center py-3">
                                        <Spinner size="sm" tone="muted" label="Loading older messages" />
                                    </div>
                                )}
                                {!meta.hasMore && !meta.loading && roomMessages.length > 0 && (
                                    <p className="py-4 text-center text-xs text-muted-ink">This is the start of the conversation</p>
                                )}

                                {meta.loading && roomMessages.length === 0 ? (
                                    <div className="space-y-3 py-4" aria-hidden="true">
                                        {[60, 40, 70, 35].map((w, i) => (
                                            <div key={i} className={`flex ${i % 2 ? 'justify-end' : ''}`}>
                                                <Skeleton className="h-10 !rounded-[20px] !bg-white/80" style={{ width: `${w}%` }} />
                                            </div>
                                        ))}
                                    </div>
                                ) : roomMessages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center px-6">
                                        <Dishu size={110} />
                                        <p className="mt-2 text-[17px] font-bold text-ink">Say hello 👋</p>
                                        <p className="mt-1 text-sm text-muted-ink">No messages here yet. Start the conversation.</p>
                                    </div>
                                ) : (
                                    roomMessages.map((msg, idx) => {
                                        const prev = roomMessages[idx - 1];
                                        const next = roomMessages[idx + 1];
                                        const isMe = msg.senderId === myId || msg.sender?.id === myId;
                                        const t = new Date(msg.createdAt).getTime();
                                        const newDay = !prev || !sameDay(prev.createdAt, msg.createdAt);
                                        const first = newDay || prev.senderId !== msg.senderId || t - new Date(prev.createdAt).getTime() > GROUP_GAP_MS;
                                        const last =
                                            !next || next.senderId !== msg.senderId || !sameDay(next.createdAt, msg.createdAt) || new Date(next.createdAt).getTime() - t > GROUP_GAP_MS;
                                        const firstUnread = !isMe && t > lastReadAt && (!prev || new Date(prev.createdAt).getTime() <= lastReadAt);
                                        return (
                                            <React.Fragment key={msg.id}>
                                                {newDay && (
                                                    <div className="flex justify-center my-4">
                                                        <span className="px-3 py-1 rounded-full bg-white border border-line text-xs font-medium text-muted-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                                                            {dayLabel(msg.createdAt)}
                                                        </span>
                                                    </div>
                                                )}
                                                {firstUnread && (
                                                    <div className="relative flex justify-center my-4" role="separator">
                                                        <div className="absolute inset-x-0 top-1/2 border-t border-brand-tint" />
                                                        <span className="relative px-3 py-1 rounded-full bg-brand-soft text-brand-text text-xs font-bold">Unread messages</span>
                                                    </div>
                                                )}
                                                <Bubble
                                                    msg={msg}
                                                    isMe={isMe}
                                                    first={first || firstUnread}
                                                    last={last}
                                                    showName={isGroup}
                                                    onImage={setViewerUrl}
                                                    onReply={() => {
                                                        setReplyingTo(msg);
                                                        setEditingMessage(null);
                                                        textareaRef.current?.focus();
                                                    }}
                                                    onEdit={() => {
                                                        setEditingMessage(msg);
                                                        setReplyingTo(null);
                                                        setInput(msg.content);
                                                        textareaRef.current?.focus();
                                                    }}
                                                />
                                            </React.Fragment>
                                        );
                                    })
                                )}
                            </div>

                            <AnimatePresence>
                                {showJump && (
                                    <motion.div className="absolute bottom-4 right-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                                        <IconButton
                                            label="Jump to latest message"
                                            variant="outline"
                                            icon={<ArrowDown size={18} />}
                                            onClick={jumpToBottom}
                                            className="!border-line-strong shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Composer */}
                        <div className="shrink-0 border-t border-line bg-white px-3 sm:px-5 py-3">
                            {(replyingTo || editingMessage) && (
                                <div className="mb-2 flex items-center gap-3 rounded-xl bg-surface-alt px-3 py-2 border-l-[3px] border-brand">
                                    {editingMessage ? <Pencil size={15} className="text-brand shrink-0" /> : <Reply size={15} className="text-brand shrink-0" />}
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-brand-text">{editingMessage ? 'Editing message' : `Replying to ${replyingTo.sender?.name || 'message'}`}</p>
                                        <p className="text-xs text-muted-ink truncate">
                                            {previewText((editingMessage || replyingTo).content, (editingMessage || replyingTo).type).text}
                                        </p>
                                    </div>
                                    <IconButton
                                        label={editingMessage ? 'Cancel editing' : 'Cancel reply'}
                                        size="sm"
                                        icon={<X size={16} />}
                                        onClick={() => {
                                            if (editingMessage) setInput('');
                                            setReplyingTo(null);
                                            setEditingMessage(null);
                                        }}
                                        className="hover:!bg-white"
                                    />
                                </div>
                            )}

                            <div className="relative">
                                {showEmoji && (
                                    <div className="absolute bottom-[calc(100%+8px)] left-0 z-20 w-[300px] rounded-2xl border border-line-strong bg-white p-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                                        <div className="grid grid-cols-8 gap-1">
                                            {EMOJIS.map((em) => (
                                                <Button
                                                    key={em}
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    aria-label={`Insert ${em}`}
                                                    onClick={() => {
                                                        setInput((v) => v + em);
                                                        textareaRef.current?.focus();
                                                    }}
                                                    className="!h-9 !w-9 text-xl !font-normal"
                                                >
                                                    {em}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <input type="file" multiple accept="image/*,video/*,audio/*,.pdf,.doc,.docx" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />

                                <form onSubmit={handleSend} className="flex items-end gap-2">
                                    <div className="flex-1 flex items-end gap-1 rounded-[26px] bg-surface-alt border border-transparent focus-within:border-ink focus-within:bg-white transition-colors pl-1.5 pr-1.5 py-1.5">
                                        <IconButton
                                            label="Emoji"
                                            icon={<Smile size={21} />}
                                            active={showEmoji}
                                            aria-expanded={showEmoji}
                                            onClick={() => setShowEmoji((v) => !v)}
                                            className={showEmoji ? '!bg-brand-soft !text-brand' : 'hover:!bg-transparent'}
                                        />
                                        <Textarea
                                            ref={textareaRef}
                                            autoGrow
                                            maxHeight={132}
                                            rows={1}
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) handleSend(e);
                                            }}
                                            placeholder={isUploading ? 'Uploading…' : editingMessage ? 'Edit your message' : 'Message'}
                                            disabled={isUploading}
                                            aria-label="Message"
                                            className="flex-1 min-w-0 !bg-transparent !border-0 !ring-0 !rounded-none !px-0 !py-2.5 !text-[15px] leading-5 placeholder:!text-muted-ink"
                                        />
                                        <IconButton label="Attach files" icon={<Paperclip size={20} />} loading={isUploading} onClick={() => fileInputRef.current?.click()} className="hover:!bg-transparent" />
                                    </div>
                                    <IconButton
                                        type="submit"
                                        label={editingMessage ? 'Save edit' : 'Send'}
                                        variant="primary"
                                        size="lg"
                                        icon={editingMessage ? <CheckCheck size={21} /> : <Send size={20} className="-ml-0.5" />}
                                        disabled={!input.trim() || !connected}
                                        className="!h-[52px] !w-[52px]"
                                    />
                                </form>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#FAF8F6] [background-image:radial-gradient(rgba(232,112,42,0.07)_1px,transparent_1px)] [background-size:18px_18px]">
                        <Dishu size={140} />
                        <h2 className="mt-3 text-xl font-bold text-ink">Pick a chat</h2>
                        <p className="mt-1 max-w-sm text-[15px] text-muted-ink leading-relaxed">
                            Talk with your teachers and class. Choose a conversation on the left to start.
                        </p>
                    </div>
                )}
            </section>

            {/* Photo viewer */}
            <Dialog open={!!viewerUrl} onOpenChange={(o) => !o && closeViewer()} size="full" tone="dark" className="!bg-transparent !shadow-none">
                <DialogHeader className="items-center">
                    <DialogTitle className="sr-only">Photo</DialogTitle>
                    <div className="flex justify-end gap-2">
                        <Button variant="glass" size="sm" shape="pill" leftIcon={<ExternalLink size={16} />} render={<a href={viewerUrl} target="_blank" rel="noopener noreferrer" />}>
                            Open
                        </Button>
                        <Button variant="glass" size="sm" shape="pill" leftIcon={<Download size={16} />} render={<a href={viewerUrl} download />}>
                            Download
                        </Button>
                    </div>
                </DialogHeader>
                <div className="flex-1 min-h-0 flex items-center justify-center p-4 pt-0" onClick={closeViewer}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={viewerUrl} alt="Shared photo" className="max-w-full max-h-full object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
                </div>
            </Dialog>
        </div>
    );
}
