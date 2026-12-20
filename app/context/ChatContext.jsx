'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import axios from 'axios';

const ChatContext = createContext();

/** Messages per page: the newest page when a room opens, then older pages on scroll-up. */
const MESSAGE_PAGE_SIZE = 30;

/** Server root (no /api/web), with localhost swapped for the page's host on other devices. */
const apiRoot = () => {
    let backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
    if (typeof window !== 'undefined' && backendUrl.includes('localhost') && !window.location.hostname.includes('localhost')) {
        backendUrl = backendUrl.replace('localhost', window.location.hostname);
    }
    return backendUrl.split('/api/web')[0];
};

export const ChatProvider = ({ children }) => {
    const { user, token, selectedRole, selectedUserId } = useAuth();
    const [socket, setSocket] = useState(null);
    const [rooms, setRooms] = useState([]);
    const [roomsLoading, setRoomsLoading] = useState(true);
    const [activeRoomId, setActiveRoomId] = useState(null);
    const [messages, setMessages] = useState({}); // { [roomId]: [oldest … newest] }
    // { [roomId]: { loading, loadingOlder, hasMore, nextCursor } }
    const [messageMeta, setMessageMeta] = useState({});
    const [connected, setConnected] = useState(false);
    const activeRoomRef = useRef(null);

    useEffect(() => {
        activeRoomRef.current = activeRoomId;
    }, [activeRoomId]);

    const authHeaders = useCallback(
        () => ({
            Authorization: `Bearer ${token}`,
            'x-selected-role': selectedRole || '',
            'x-selected-user-id': selectedUserId || '',
        }),
        [token, selectedRole, selectedUserId]
    );

    useEffect(() => {
        if (!token || !user) return undefined;

        const root = apiRoot();
        const newSocket = io(root, { transports: ['websocket'], reconnection: true });

        newSocket.on('connect', () => {
            setConnected(true);
            newSocket.emit('authenticate', selectedUserId || user.id);
        });
        newSocket.on('disconnect', () => setConnected(false));

        newSocket.on('new_message', (message) => {
            setMessages((prev) => {
                const list = prev[message.roomId];
                // Rooms never opened keep no message list; the room row shows the preview instead.
                if (!list) return prev;
                if (list.some((m) => m.id === message.id)) return prev;
                return { ...prev, [message.roomId]: [...list, message] };
            });
            const mine = message.senderId === (selectedUserId || user.id);
            setRooms((prev) =>
                prev.map((r) =>
                    r.id === message.roomId
                        ? {
                              ...r,
                              lastMessage: message.content,
                              lastMessageType: message.type,
                              lastMessageSender: message.sender?.name,
                              lastMessageTime: message.createdAt,
                              unreadCount: mine || activeRoomRef.current === r.id ? r.unreadCount || 0 : (r.unreadCount || 0) + 1,
                          }
                        : r
                )
            );
        });

        newSocket.on('message_edited', (message) => {
            setMessages((prev) =>
                prev[message.roomId]
                    ? { ...prev, [message.roomId]: prev[message.roomId].map((m) => (m.id === message.id ? { ...m, ...message } : m)) }
                    : prev
            );
        });

        setSocket(newSocket);

        axios
            .get(`${root}/api/web/chat/rooms`, { headers: authHeaders() })
            .then((res) => {
                if (res.data.success) setRooms(res.data.data);
            })
            .catch((err) => console.error('Error fetching chat rooms:', err))
            .finally(() => setRoomsLoading(false));

        return () => {
            newSocket.close();
            setSocket(null);
        };
    }, [token, user, selectedUserId, authHeaders]);

    /** Fetches one page of a room's messages; `before` = oldest id already shown. */
    const fetchMessagePage = useCallback(
        async (roomId, before) => {
            const params = { limit: MESSAGE_PAGE_SIZE };
            if (before) params.before = before;
            const res = await axios.get(`${apiRoot()}/api/web/chat/rooms/${roomId}/messages`, { headers: authHeaders(), params });
            if (!res.data.success) throw new Error(res.data.message || 'Failed to load messages');
            return { items: res.data.data || [], pagination: res.data.pagination || {} };
        },
        [authHeaders]
    );

    // Newest page whenever a room is opened.
    useEffect(() => {
        if (!activeRoomId || !token) return undefined;
        let cancelled = false;
        const roomId = activeRoomId;
        const t = setTimeout(async () => {
            setMessageMeta((m) => ({ ...m, [roomId]: { ...(m[roomId] || {}), loading: true } }));
            try {
                const { items, pagination } = await fetchMessagePage(roomId);
                if (cancelled) return;
                setMessages((prev) => ({ ...prev, [roomId]: items }));
                setMessageMeta((m) => ({
                    ...m,
                    [roomId]: { loading: false, loadingOlder: false, hasMore: !!pagination.hasMore, nextCursor: pagination.nextCursor || null },
                }));
            } catch (err) {
                console.error('Error fetching messages:', err);
                if (!cancelled) setMessageMeta((m) => ({ ...m, [roomId]: { ...(m[roomId] || {}), loading: false, error: true } }));
            }
        }, 0);
        return () => {
            cancelled = true;
            clearTimeout(t);
        };
    }, [activeRoomId, token, fetchMessagePage]);

    /** Loads the page before the oldest message shown (scroll-up). */
    const loadingOlderRef = useRef(false);
    const loadOlderMessages = useCallback(
        async (roomId) => {
            const meta = messageMeta[roomId];
            if (!meta?.hasMore || !meta.nextCursor || loadingOlderRef.current) return;
            loadingOlderRef.current = true;
            setMessageMeta((m) => ({ ...m, [roomId]: { ...m[roomId], loadingOlder: true } }));
            try {
                const { items, pagination } = await fetchMessagePage(roomId, meta.nextCursor);
                setMessages((prev) => {
                    const have = new Set((prev[roomId] || []).map((x) => x.id));
                    return { ...prev, [roomId]: [...items.filter((x) => !have.has(x.id)), ...(prev[roomId] || [])] };
                });
                setMessageMeta((m) => ({
                    ...m,
                    [roomId]: { ...m[roomId], loadingOlder: false, hasMore: !!pagination.hasMore, nextCursor: pagination.nextCursor || null },
                }));
            } catch (err) {
                console.error('Error fetching older messages:', err);
                setMessageMeta((m) => ({ ...m, [roomId]: { ...m[roomId], loadingOlder: false } }));
            } finally {
                loadingOlderRef.current = false;
            }
        },
        [messageMeta, fetchMessagePage]
    );

    const sendMessage = useCallback(
        (roomId, content, replyToId = null, type = 'TEXT') => {
            if (socket && connected) {
                socket.emit('send_message', { roomId, senderId: selectedUserId || user.id, content, replyToId, type });
                return true;
            }
            console.warn('Chat: cannot send, socket not connected');
            return false;
        },
        [socket, connected, user, selectedUserId]
    );

    const editMessage = useCallback(
        (messageId, content) => {
            if (socket && connected) {
                socket.emit('edit_message', { messageId, senderId: selectedUserId || user.id, content });
            }
        },
        [socket, connected, user, selectedUserId]
    );

    const markRoomAsRead = useCallback(
        async (roomId) => {
            if (!token) return;
            try {
                await axios.post(`${apiRoot()}/api/web/chat/rooms/${roomId}/read`, {}, { headers: authHeaders() });
                // Clear the count but keep lastReadAt so the "Unread messages" divider stays put.
                setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, unreadCount: 0 } : r)));
            } catch (error) {
                console.error('Error marking room as read:', error);
            }
        },
        [token, authHeaders]
    );

    return (
        <ChatContext.Provider
            value={{
                socket,
                rooms,
                roomsLoading,
                messages,
                messageMeta,
                loadOlderMessages,
                activeRoomId,
                setActiveRoomId,
                sendMessage,
                editMessage,
                markRoomAsRead,
                connected,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
