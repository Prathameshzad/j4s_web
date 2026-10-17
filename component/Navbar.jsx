'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../app/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, Sparkles, User as UserIcon } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-6 sm:pt-4 transition-all duration-300">
            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`mx-auto max-w-7xl rounded-2xl sm:rounded-3xl border transition-all duration-300 ${
                    scrolled
                        ? 'border-slate-200/90 bg-white/90 p-2 sm:p-2.5 shadow-2xl shadow-slate-900/10 backdrop-blur-2xl dark:border-slate-800/90 dark:bg-slate-950/90'
                        : 'border-white/50 bg-white/75 p-2.5 sm:p-3 shadow-xl shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/75'
                }`}
            >
                <div className="flex items-center justify-between px-2 sm:px-4 py-1">
                    {/* Brand / Enlarged Logo */}
                    <div className="flex items-center">
                        <Link href="/" className="group flex items-center gap-3.5">
                            <motion.div
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent p-2 border border-orange-500/15 dark:border-orange-400/25 shadow-sm transition-all duration-300 group-hover:border-orange-500/40 group-hover:shadow-md group-hover:shadow-orange-500/10"
                            >
                                <img
                                    src="/justlogo.png"
                                    alt="Shiksha Disha Logo"
                                    className="h-12 sm:h-14 md:h-16 w-auto object-contain mix-blend-multiply dark:mix-blend-normal filter drop-shadow-sm transition-all duration-300 group-hover:drop-shadow-md group-hover:scale-105"
                                />
                            </motion.div>
                            
                            <div className="flex flex-col justify-center">
                                <span className="text-xl sm:text-2xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans transition-colors duration-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                                    Shiksha Disha
                                </span>
                                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-orange-600/90 dark:text-orange-400/90 -mt-0.5 hidden sm:block">
                                    Smart Education Platform
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links - Pill Design */}
                    <div className="hidden md:flex items-center gap-1.5 bg-slate-100/70 dark:bg-slate-900/70 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 backdrop-blur-md">
                        {[
                            { name: 'Features', href: '#features' },
                            { name: 'Pricing', href: '#pricing' },
                            { name: 'Contact', href: '#contact' },
                        ].map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="relative text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white px-4 py-2 rounded-xl transition-all duration-200 hover:bg-white dark:hover:bg-slate-800/90 hover:shadow-sm hover:shadow-slate-900/5"
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>

                    {/* Right Hand Actions */}
                    <div className="hidden md:flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2.5 bg-orange-50/80 dark:bg-orange-950/40 px-3.5 py-1.5 rounded-xl border border-orange-200/70 dark:border-orange-900/50">
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
                                    </span>
                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                        Hi, <span className="font-bold text-orange-600 dark:text-orange-400">{user.name}</span>
                                    </span>
                                </div>
                                <Link
                                    href="/dashboard"
                                    className="group relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-orange-500/20 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/35 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                                >
                                    <span className="relative z-10 flex items-center gap-1.5">
                                        Dashboard
                                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                                    </span>
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 px-6 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    Get Started
                                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </span>
                                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-orange-600 to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                {/* Soft Glow */}
                                <div className="absolute -inset-1 rounded-2xl bg-orange-500 opacity-0 blur-md group-hover:opacity-30 transition-all duration-300" />
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Trigger Button */}
                    <div className="flex md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/60 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 transition-all hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            aria-label="Toggle Navigation Menu"
                        >
                            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </div>
            </motion.nav>

            {/* Premium Mobile Menu Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop overlay */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 top-[84px] -z-10 bg-slate-950/60 backdrop-blur-md md:hidden"
                        />
                        {/* Drawer body */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                            className="fixed inset-y-0 right-0 top-[84px] z-40 w-full max-w-sm border-l border-slate-200/80 bg-white/95 p-6 shadow-2xl backdrop-blur-2xl dark:border-slate-800/80 dark:bg-slate-950/95 md:hidden flex flex-col justify-between"
                        >
                            <div className="flex flex-col gap-6 mt-2">
                                {/* Mobile Header Logo */}
                                <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-900">
                                    <div className="relative flex items-center justify-center rounded-2xl bg-orange-500/10 p-2 border border-orange-500/20">
                                        <img
                                            src="/justlogo.png"
                                            alt="Shiksha Disha Logo"
                                            className="h-12 w-auto object-contain mix-blend-multiply dark:mix-blend-normal"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Shiksha Disha</h3>
                                        <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">Smart Education Platform</p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    {[
                                        { name: 'Features', href: '#features' },
                                        { name: 'Pricing', href: '#pricing' },
                                        { name: 'Contact', href: '#contact' },
                                    ].map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            onClick={() => setIsOpen(false)}
                                            className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-bold text-slate-800 hover:text-orange-600 hover:bg-orange-50/60 transition-all dark:text-slate-100 dark:hover:text-orange-400 dark:hover:bg-slate-900/60"
                                        >
                                            <span>{item.name}</span>
                                            <ArrowRight className="h-4 w-4 text-slate-400" />
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-slate-900">
                                {user ? (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-center gap-3 px-2">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-bold dark:bg-orange-950 dark:text-orange-400">
                                                <UserIcon className="h-5 w-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Signed in as</span>
                                                <span className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</span>
                                            </div>
                                        </div>
                                        <Link
                                            href="/dashboard"
                                            onClick={() => setIsOpen(false)}
                                            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 py-3.5 text-sm font-bold text-white transition-all hover:shadow-lg hover:shadow-orange-500/25 active:scale-95"
                                        >
                                            Go to Dashboard
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                ) : (
                                    <Link
                                        href="/login"
                                        onClick={() => setIsOpen(false)}
                                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/25 transition-all hover:shadow-orange-500/40 active:scale-95"
                                    >
                                        Get Started
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;

