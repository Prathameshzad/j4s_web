'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    ChevronRight,
    Menu,
    X,
    LogOut
} from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import { NAV_ITEMS } from '@/utils/navigation';

// 'STUDENT' -> 'Student'
const toSentence = (value) => {
    const str = String(value || '').replace(/_/g, ' ').toLowerCase();
    return str.charAt(0).toUpperCase() + str.slice(1);
};

const WebSidebar = () => {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-white overflow-hidden border-r border-line">
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-5 border-b border-line">
                <div className="relative flex h-11 w-11 items-center justify-center shrink-0 rounded-xl bg-brand-soft p-1.5">
                    <img src="/justlogo.png" alt="Shiksha Disha Icon" className="h-full w-full object-contain mix-blend-multiply" />
                </div>
                <div className="flex flex-col">
                    <span className="text-base font-bold text-ink leading-snug">Shiksha Disha</span>
                    <span className="text-xs font-medium text-muted-ink">{toSentence(user?.userType || 'User')} portal</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-3 py-4">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[15px] transition-colors ${isActive
                                ? 'bg-brand-soft text-brand-deep font-bold'
                                : 'font-medium text-ink-soft hover:bg-surface-alt hover:text-ink'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <Icon size={20} className={isActive ? 'text-brand' : 'text-faint group-hover:text-ink-soft'} />
                                {item.label}
                            </div>
                            {isActive && <ChevronRight size={14} />}
                        </Link>
                    );
                })}
            </nav>

            {/* User Info & Logout */}
            <div className="border-t border-line p-3">
                <div className="mb-3 flex items-center gap-3 px-3">
                    <div className="h-10 w-10 rounded-full bg-brand-soft flex items-center justify-center text-brand-text font-bold">
                        {user?.name?.charAt(0)}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="truncate text-sm font-bold text-ink">{user?.name}</span>
                        <span className="truncate text-xs text-muted-ink">{toSentence(user?.roles?.[0] || 'Member')}</span>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium text-ink-soft transition-colors hover:bg-red-50 hover:text-danger"
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <div className="hidden h-screen w-72 lg:block sticky top-0">
                <SidebarContent />
            </div>

            {/* Mobile Sidebar Toggle */}
            <div className="lg:hidden fixed top-4 left-4 z-[60]">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ink border border-line-strong shadow-lg"
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Sidebar Overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="fixed inset-0 bg-ink/40" onClick={() => setIsOpen(false)} />
                    <div className="relative h-full w-72 animate-fadeIn">
                        <SidebarContent />
                    </div>
                </div>
            )}
        </>
    );
};

export default WebSidebar;
