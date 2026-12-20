'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, ArrowRight, LifeBuoy, LayoutDashboard } from 'lucide-react';
import Dishu from '@/components/Dishu';
import { Chip, buttonClasses } from '@/component/ui/CustomUI';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-alt px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-lg rounded-2xl border border-line-strong bg-white px-6 py-10 text-center sm:px-10"
      >
        <Dishu size={140} className="mx-auto" />

        <Chip tone="orange" className="mt-4">
          Error 404
        </Chip>

        <h1 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
          This page flew away
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-[15px] font-medium leading-relaxed text-muted-ink">
          Dishu looked everywhere but couldn&apos;t find it. The page may have moved to a different classroom, or it never existed in this syllabus.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className={buttonClasses({ size: 'sm', fullWidth: true, className: 'group !h-11 !px-6 sm:w-auto' })}
          >
            <Home size={16} />
            Back to home
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/dashboard"
            className={buttonClasses({ variant: 'outline', size: 'sm', fullWidth: true, className: '!h-11 !px-6 sm:w-auto' })}
          >
            <LayoutDashboard size={16} />
            Go to dashboard
          </Link>
        </div>

        <Link
          href="/dashboard/support"
          className={buttonClasses({ variant: 'link', size: 'sm', className: 'mt-5 !gap-1.5 text-brand-text' })}
        >
          <LifeBuoy size={15} />
          Get help
        </Link>
      </motion.div>
    </div>
  );
}
