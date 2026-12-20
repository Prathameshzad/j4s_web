'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads a cursor-paged API list a page at a time and loads the next page when the
 * returned `sentinelRef` element scrolls into view (infinite scroll).
 *
 * The API must answer `{ success, data: [...], pagination: { hasMore, nextCursor } }`.
 *
 * @param {(cursor: string | null, signal: AbortSignal) => Promise<any>} fetchPage
 *        fetches one page; called with the previous page's nextCursor (null for the first).
 * @param {unknown[]} deps  when any of these change the list starts over from page one.
 * @param {{ enabled?: boolean }} [opts]
 */
export function useCursorList(fetchPage, deps, { enabled = true } = {}) {
    const [items, setItems] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | idle | more | error
    const [hasMore, setHasMore] = useState(false);
    const cursorRef = useRef(null);
    const busyRef = useRef(false);
    const abortRef = useRef(null);
    const fetchRef = useRef(fetchPage);
    useEffect(() => {
        fetchRef.current = fetchPage;
    });

    const load = useCallback(async (reset) => {
        if (busyRef.current && !reset) return;
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        busyRef.current = true;
        if (reset) cursorRef.current = null;
        setStatus(reset ? 'loading' : 'more');
        try {
            const result = await fetchRef.current(cursorRef.current, controller.signal);
            if (controller.signal.aborted) return;
            if (!result?.success) throw new Error(result?.message || 'Request failed');
            const page = Array.isArray(result.data) ? result.data : [];
            const more = !!result.pagination?.hasMore;
            cursorRef.current = result.pagination?.nextCursor ?? null;
            setItems((prev) => (reset ? page : [...prev, ...page.filter((n) => !prev.some((p) => p.id === n.id))]));
            setHasMore(more && !!cursorRef.current);
            setStatus('idle');
        } catch (err) {
            if (err?.name === 'AbortError' || controller.signal.aborted) return;
            console.error(err);
            setStatus('error');
        } finally {
            if (abortRef.current === controller) busyRef.current = false;
        }
    }, []);

    // Start over whenever the inputs change.
    useEffect(() => {
        if (!enabled) return undefined;
        const t = setTimeout(() => load(true), 0);
        return () => {
            clearTimeout(t);
            abortRef.current?.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enabled, load, ...deps]);

    // Next page when the sentinel becomes visible.
    const observerRef = useRef(null);
    const sentinelRef = useCallback(
        (node) => {
            observerRef.current?.disconnect();
            if (!node || !hasMore || status !== 'idle') return;
            observerRef.current = new IntersectionObserver(
                (entries) => {
                    if (entries[0]?.isIntersecting) load(false);
                },
                { rootMargin: '400px 0px' }
            );
            observerRef.current.observe(node);
        },
        [hasMore, status, load]
    );

    return {
        items,
        setItems,
        hasMore,
        loading: status === 'loading',
        loadingMore: status === 'more',
        error: status === 'error',
        reload: () => load(true),
        loadMore: () => load(false),
        sentinelRef,
    };
}
