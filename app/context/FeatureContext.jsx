'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import axiosClient from '@/lib/axiosClient';
import { featureForPath } from '@/utils/features';
import { Card, IconTile, LoadingState, buttonClasses } from '@/component/ui/CustomUI';

/**
 * The features the Shiksha Disha admin has switched on for this school.
 *
 * The server refuses a feature that is off, so this only decides what to show: menu items,
 * home-screen tiles and a calm "not part of your plan" page if someone opens a switched-off
 * URL. The list is read after sign-in, when the profile changes (a profile can belong to
 * another school) and whenever the tab becomes visible again, so an admin's change shows up
 * without signing out.
 *
 * Until the first answer arrives every switchable feature counts as off, so a disabled menu
 * item never flashes on screen.
 */
const FeatureContext = createContext(null);

export function FeatureProvider({ profileKey, children }) {
    const [features, setFeatures] = useState(null); // null = not loaded yet
    const [names, setNames] = useState({});

    const refresh = useCallback(async () => {
        try {
            const res = await axiosClient.get('/features/me');
            const data = res.data?.data || {};
            setFeatures(data.features || []);
            setNames(Object.fromEntries((data.catalog || []).map((f) => [f.key, f.label])));
        } catch {
            // Server unreachable: keep what we knew; with nothing known, show only the basics.
            setFeatures((prev) => prev ?? []);
        }
    }, []);

    useEffect(() => {
        if (!profileKey) return undefined;
        // Starts the request; state is only set when the answer arrives.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        refresh();
        const onVisible = () => document.visibilityState === 'visible' && refresh();
        document.addEventListener('visibilitychange', onVisible);
        return () => document.removeEventListener('visibilitychange', onVisible);
    }, [profileKey, refresh]);

    const value = useMemo(
        () => ({
            loaded: features !== null,
            features: features || [],
            // null / undefined = not a switchable feature, always available
            has: (key) => !key || (features || []).includes(key),
            labelOf: (key) => names[key] || 'This feature',
        }),
        [features, names]
    );

    return <FeatureContext.Provider value={value}>{children}</FeatureContext.Provider>;
}

export const useFeatures = () =>
    // Outside the provider nothing is hidden.
    useContext(FeatureContext) || { loaded: true, features: [], has: (_key) => true, labelOf: (_key) => 'This feature' };

/** Wrap page content: shows it, or a plain "not part of your plan" page for a switched-off feature. */
export function FeatureGate({ children }) {
    const pathname = usePathname();
    const { loaded, has, labelOf } = useFeatures();
    const key = featureForPath(pathname);

    if (!key) return children;
    if (!loaded) return <div className="py-24"><LoadingState message="Loading…" /></div>;
    if (has(key)) return children;

    return (
        <div className="mx-auto flex max-w-lg flex-col items-center py-12 text-center">
            <Card className="flex w-full flex-col items-center p-8">
                <IconTile icon={Lock} accent="neutral" size="lg" shape="circle" />
                <h1 className="mt-4 text-xl font-bold text-ink">{labelOf(key)} is not part of your school&apos;s plan</h1>
                <p className="mt-2 text-[15px] text-muted-ink">
                    Your school does not have this feature switched on. Please ask your school office to contact Shiksha Disha.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/dashboard" className={buttonClasses({ variant: 'primary', size: 'sm' })}>Back to home</Link>
                </div>
            </Card>
        </div>
    );
}
