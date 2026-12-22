'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../app/context/AuthContext';
import { Menu, ArrowRight, User as UserIcon } from 'lucide-react';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, IconButton, IconTile, buttonClasses } from '@/component/ui/CustomUI';

const navItems = [
    { name: 'A school day', href: '/#day' },
    { name: 'For everyone', href: '/#roles' },
    { name: 'Features', href: '/#features' },
    { name: 'Contact', href: '/#contact' },
];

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
        <header
            className={`sticky top-0 z-50 w-full border-b bg-white transition-shadow duration-200 ${
                scrolled ? 'border-line shadow-sm' : 'border-transparent'
            }`}
        >
            <nav
                className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
            >
                {/* Brand */}
                <Link href="/" className="group flex items-center gap-3">
                    <img
                        src="/justlogo.png"
                        alt="Shiksha Disha Logo"
                        className="h-10 sm:h-11 w-auto object-contain"
                    />
                    <div className="flex flex-col justify-center">
                        <span className="text-lg sm:text-xl font-bold tracking-tight text-ink transition-colors duration-200 group-hover:text-brand">
                            Shiksha Disha
                        </span>
                        <span className="text-xs font-medium text-muted-ink -mt-0.5 hidden sm:block">
                            School management app
                        </span>
                    </div>
                </Link>

                {/* Desktop navigation */}
                <div className="hidden md:flex items-center gap-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            className="text-[15px] font-medium text-ink-soft hover:text-ink px-4 py-2 rounded-xl transition-colors duration-200 hover:bg-surface-alt"
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>

                {/* Right-hand actions */}
                <div className="hidden md:flex items-center gap-3">
                    {user ? (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-1.5">
                                <span className="h-2 w-2 rounded-full bg-success" />
                                <span className="text-sm font-medium text-ink-soft">
                                    Hi, <span className="font-bold text-ink">{user.name}</span>
                                </span>
                            </div>
                            <Link
                                href="/dashboard"
                                className={buttonClasses({ size: 'sm', className: 'group !h-11 !px-5' })}
                            >
                                Dashboard
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Link href="/login" className={buttonClasses({ variant: 'ghost', size: 'sm', className: '!h-11 !px-4' })}>
                                Log in
                            </Link>
                            <Link
                                href="/#contact"
                                className={buttonClasses({ size: 'sm', className: 'group !h-11 !px-5' })}
                            >
                                Book a demo
                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile menu trigger */}
                <div className="flex md:hidden">
                    <IconButton
                        label="Open navigation menu"
                        icon={<Menu className="h-5 w-5" />}
                        variant="outline"
                        shape="rounded"
                        onClick={() => setIsOpen(true)}
                        className="!border-line-strong"
                    />
                </div>
            </nav>

            {/* Mobile menu drawer */}
            <Dialog open={isOpen} onOpenChange={setIsOpen} variant="sheet" size="sm" className="md:hidden">
                <DialogHeader
                    className="border-b border-line"
                    icon={
                        <img
                            src="/justlogo.png"
                            alt="Shiksha Disha Logo"
                            className="h-10 w-auto object-contain"
                        />
                    }
                >
                    <DialogTitle className="!text-base">Shiksha Disha</DialogTitle>
                    <DialogDescription className="!text-xs font-medium">School management app</DialogDescription>
                </DialogHeader>
                <DialogBody className="pt-4">
                                <div className="flex flex-col gap-1">
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            onClick={() => setIsOpen(false)}
                                            className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-bold text-ink hover:text-brand-deep hover:bg-brand-soft transition-colors"
                                        >
                                            <span>{item.name}</span>
                                            <ArrowRight className="h-4 w-4 text-faint" />
                                        </Link>
                                    ))}
                                </div>
                </DialogBody>

                <DialogFooter className="!flex-col !justify-start">
                                {user ? (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-center gap-3 px-2">
                                            <IconTile icon={UserIcon} accent="orange" size="md" shape="circle" />
                                            <div className="flex flex-col">
                                                <span className="text-xs font-medium text-muted-ink">Signed in as</span>
                                                <span className="text-sm font-bold text-ink">{user.name}</span>
                                            </div>
                                        </div>
                                        <Link
                                            href="/dashboard"
                                            onClick={() => setIsOpen(false)}
                                            className={buttonClasses({ fullWidth: true })}
                                        >
                                            Go to dashboard
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        <Link
                                            href="/#contact"
                                            onClick={() => setIsOpen(false)}
                                            className={buttonClasses({ fullWidth: true })}
                                        >
                                            Book a demo
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href="/login"
                                            onClick={() => setIsOpen(false)}
                                            className={buttonClasses({ variant: 'outline', fullWidth: true, className: '!border-line-strong' })}
                                        >
                                            Log in
                                        </Link>
                                    </div>
                                )}
                </DialogFooter>
            </Dialog>
        </header>
    );
};

export default Navbar;
