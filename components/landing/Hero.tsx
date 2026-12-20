'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Dishu from '@/components/Dishu';
import { Button } from '@/component/ui/CustomUI';
import {
  ArrowRight,
  Sparkles,
  MessageSquare,
  Bell,
  Users,
  FileText,
  BookOpen,
  Play,
  Check
} from 'lucide-react';
import React, { useRef } from 'react';

const springTransition = { type: 'spring' as const, stiffness: 260, damping: 20 };

const featureCard = 'flex items-center gap-4 bg-white p-4 rounded-2xl border border-line-strong shadow-sm w-[280px]';
const featureTitle = 'text-sm font-bold text-ink';
const featureText = 'text-xs text-muted-ink mt-1';
const chip = 'h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0';

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden bg-white pt-16 pb-28 lg:pt-24 lg:pb-36 text-center flex flex-col items-center"
    >
      {/* Soft orange wash */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[640px] bg-gradient-to-b from-brand-soft to-white" />

      {/* HERO MAIN BODY */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">

        {/* Dishu the owl – brand mascot (same as the mobile app) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-2 flex items-end gap-2"
        >
          <Dishu size={112} />
          <span className="mb-8 rounded-2xl rounded-bl-sm border border-line-strong bg-white px-3.5 py-2 text-xs font-bold text-ink-soft">
            Hi, I&apos;m Dishu!
          </span>
        </motion.div>

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-white px-4 py-1.5 text-xs font-bold text-brand-deep"
        >
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          <span>India&apos;s most affordable institute management platform</span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-6 text-4xl font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl leading-tight max-w-4xl"
        >
          Manage your institute <br />
          <span className="text-brand">smarter, not harder.</span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 text-[15px] font-medium leading-relaxed text-ink-soft sm:text-base lg:text-lg max-w-2xl"
        >
          Shiksha Disha helps schools, colleges, and coaching institutes manage academics,
          communication, attendance, notices, and administration through one smart digital ecosystem.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <motion.div whileTap={{ scale: 0.98 }} transition={springTransition}>
            <Button
              render={<Link href="/login" />}
              className="group h-12 rounded-xl bg-brand px-7 text-[15px] font-bold text-white hover:bg-brand-deep transition-colors cursor-pointer"
            >
              Start your free trial
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.98 }} transition={springTransition}>
            <Button
              render={<Link href="#features" />}
              variant="outline"
              className="group h-12 rounded-xl border border-line-strong bg-white px-7 text-[15px] font-bold text-ink hover:bg-surface-alt transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-brand text-brand group-hover:bg-brand group-hover:text-white transition-colors">
                <Play className="h-2 w-2 fill-current ml-0.5" />
              </span>
              See how it works
            </Button>
          </motion.div>
        </motion.div>

        {/* Trust Badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-muted-ink"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint-soft text-mint-text">
            <Check className="h-3 w-3 stroke-[3]" />
          </span>
          <span>Secure. Reliable. Built for educational excellence.</span>
        </motion.div>

        {/* VISUAL ECOSYSTEM CANVAS */}
        <div className="hidden lg:block relative mt-20 w-full max-w-6xl">

          {/* Orbit rings */}
          <div className="absolute inset-0 flex items-center justify-center -z-10 pointer-events-none">
            <svg className="w-[90%] h-[90%] opacity-25" viewBox="0 0 1000 500" fill="none">
              <ellipse cx="500" cy="250" rx="360" ry="180" stroke="#E8702A" strokeWidth="1.5" strokeDasharray="6 6" />
              <ellipse cx="500" cy="250" rx="440" ry="220" stroke="#E8702A" strokeWidth="1" strokeOpacity="0.3" />
            </svg>
          </div>

          <div className="hidden lg:grid grid-cols-12 gap-8 items-center min-h-[500px]">

            {/* Left Column */}
            <div className="col-span-3 flex flex-col gap-6 text-right items-end pr-4">
              <motion.div whileHover={{ x: -4 }} className={featureCard}>
                <div className="text-left flex-grow">
                  <h4 className={featureTitle}>Real-time attendance</h4>
                  <p className={featureText}>Digital attendance for students and staff</p>
                </div>
                <div className={`${chip} bg-brand-soft text-brand`}>
                  <Users className="h-5 w-5" />
                </div>
              </motion.div>

              <motion.div whileHover={{ x: -4 }} className={featureCard}>
                <div className="text-left flex-grow">
                  <h4 className={featureTitle}>Subject chat groups</h4>
                  <p className={featureText}>Dedicated groups for every classroom</p>
                </div>
                <div className={`${chip} bg-grape-soft text-grape`}>
                  <MessageSquare className="h-5 w-5" />
                </div>
              </motion.div>

              <motion.div whileHover={{ x: -4 }} className={featureCard}>
                <div className="text-left flex-grow">
                  <h4 className={featureTitle}>Leave management</h4>
                  <p className={featureText}>Apply, approve and track leaves digitally</p>
                </div>
                <div className={`${chip} bg-mint-soft text-mint`}>
                  <FileText className="h-5 w-5" />
                </div>
              </motion.div>
            </div>

            {/* Center Column: twin phones */}
            <div className="col-span-6 flex justify-center items-center gap-6">

              {/* Phone 1: Attendance */}
              <motion.div
                initial={{ rotate: -4, y: 15 }}
                animate={{ y: [15, 0, 15] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative border-[8px] border-ink bg-ink rounded-[2rem] h-[450px] w-[230px] shadow-xl overflow-hidden flex flex-col pt-6 px-3.5 pb-3.5 text-left"
              >
                <div className="absolute top-0 inset-x-0 h-4 bg-ink rounded-b-xl z-20 flex justify-center items-center">
                  <div className="h-1.5 w-14 bg-ink-soft rounded-full" />
                </div>
                <div className="absolute inset-0 bg-surface-alt pt-7 px-2.5 pb-2.5 flex flex-col justify-between overflow-hidden">
                  <div className="flex flex-col gap-2.5">
                    <div className="flex justify-between items-center text-[11px] text-faint font-bold border-b pb-1.5 border-line">
                      <span>9:41</span>
                      <span className="text-ink">Attendance</span>
                      <div className="h-1 w-1 bg-mint rounded-full" />
                    </div>
                    <div className="flex flex-col items-center bg-white rounded-xl p-2.5 border border-line-strong relative">
                      <div className="relative h-20 w-20 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path className="text-line" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          <path className="text-mint" strokeWidth="3" strokeDasharray="92, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center leading-none">
                          <span className="text-[11px] font-bold text-ink">92%</span>
                          <span className="text-[7px] text-muted-ink font-bold mt-0.5">Present</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 w-full mt-2 border-t border-line pt-2 text-[11px] font-bold text-center">
                        <div>
                          <p className="text-mint">240</p>
                          <p className="text-muted-ink text-[7px]">Present</p>
                        </div>
                        <div>
                          <p className="text-danger">18</p>
                          <p className="text-muted-ink text-[7px]">Absent</p>
                        </div>
                        <div>
                          <p className="text-sun">06</p>
                          <p className="text-muted-ink text-[7px]">Leave</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="text-[11px] text-ink font-bold">Recent activity</div>
                      <div className="bg-white p-1.5 rounded-lg border border-line flex items-center justify-between text-[9px] font-bold text-ink">
                        <span>Rohit Sharma</span>
                        <span className="rounded-full bg-mint-soft px-1.5 text-mint-text">Present</span>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-line flex items-center justify-between text-[9px] font-bold text-ink">
                        <span>Ananya Singh</span>
                        <span className="rounded-full bg-mint-soft px-1.5 text-mint-text">Present</span>
                      </div>
                    </div>
                  </div>
                  <div className="h-1 w-20 bg-line-strong rounded-full mx-auto" />
                </div>
              </motion.div>

              {/* Phone 2: Notice board */}
              <motion.div
                initial={{ rotate: 4, y: 0 }}
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                className="relative border-[8px] border-ink bg-ink rounded-[2rem] h-[450px] w-[230px] shadow-xl overflow-hidden flex flex-col pt-6 px-3.5 pb-3.5 text-left"
              >
                <div className="absolute top-0 inset-x-0 h-4 bg-ink rounded-b-xl z-20 flex justify-center items-center">
                  <div className="h-1.5 w-14 bg-ink-soft rounded-full" />
                </div>
                <div className="absolute inset-0 bg-surface-alt pt-7 px-2.5 pb-2.5 flex flex-col justify-between overflow-hidden">
                  <div className="flex flex-col gap-2.5">
                    <div className="flex justify-between items-center text-[11px] text-faint font-bold border-b pb-1.5 border-line">
                      <span>9:41</span>
                      <span className="text-ink">Notice board</span>
                      <div className="h-1 w-1 bg-brand rounded-full" />
                    </div>
                    <div className="grid grid-cols-3 gap-1 bg-white border border-line p-0.5 rounded-lg text-center text-[10px] font-bold">
                      <span className="bg-brand-soft rounded-md p-1 text-brand-deep">All</span>
                      <span className="p-1 text-muted-ink">General</span>
                      <span className="p-1 text-muted-ink">Important</span>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-white border border-line-strong p-2 rounded-xl relative">
                        <span className="absolute top-2 right-2 rounded-full bg-brand-soft px-1.5 text-[7px] font-bold text-brand-text">Urgent</span>
                        <h5 className="text-[11px] font-bold text-ink">Annual Day celebration</h5>
                        <p className="text-[8px] text-muted-ink mt-0.5">24 May 2026</p>
                      </div>
                      <div className="bg-white border border-line-strong p-2 rounded-xl">
                        <h5 className="text-[11px] font-bold text-ink">Sports Day notice</h5>
                        <p className="text-[8px] text-muted-ink mt-0.5">20 May 2026</p>
                      </div>
                      <div className="bg-white border border-line-strong p-2 rounded-xl">
                        <h5 className="text-[11px] font-bold text-ink">Holiday announcement</h5>
                        <p className="text-[8px] text-muted-ink mt-0.5">18 May 2026</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-1 w-20 bg-line-strong rounded-full mx-auto" />
                </div>
              </motion.div>

            </div>

            {/* Right Column */}
            <div className="col-span-3 flex flex-col gap-6 text-left items-start pl-4">
              <motion.div whileHover={{ x: 4 }} className={featureCard}>
                <div className={`${chip} bg-sky-soft text-sky`}>
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <h4 className={featureTitle}>Notice management</h4>
                  <p className={featureText}>Send important announcements instantly</p>
                </div>
              </motion.div>

              <motion.div whileHover={{ x: 4 }} className={featureCard}>
                <div className={`${chip} bg-berry-soft text-berry`}>
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h4 className={featureTitle}>PTM &amp; parent groups</h4>
                  <p className={featureText}>Stay connected with parents and guardians</p>
                </div>
              </motion.div>

              <motion.div whileHover={{ x: 4 }} className={featureCard}>
                <div className={`${chip} bg-sun-soft text-sun`}>
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h4 className={featureTitle}>Systematic assignments</h4>
                  <p className={featureText}>Create, assign and track homework easily</p>
                </div>
              </motion.div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
