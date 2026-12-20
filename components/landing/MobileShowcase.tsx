'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SmartestPhoneMockup } from './PhoneMockup';
import { Smartphone, ShieldCheck, BellRing, Sparkles } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, IconTile, Chip } from '@/component/ui/CustomUI';

const pointRow = 'flex items-center gap-3 text-sm text-ink-soft';
const storeBadge = 'flex items-center gap-2.5 rounded-xl bg-ink px-4 py-2 text-white select-none';

export default function MobileShowcase() {
  const [activeTab, setActiveTab] = React.useState<'student' | 'teacher'>('student');

  const tabs = [
    { id: 'student', label: 'Student / parent' },
    { id: 'teacher', label: 'Teacher / admin' },
  ];

  return (
    <section id="mobile-app" className="lg:hidden relative py-20 bg-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-text"
          >
            <Smartphone className="h-3.5 w-3.5 text-brand" />
            <span>Mobile-first ecosystem</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
          >
            Education operating system, <br />
            <span className="text-brand">in the palm of your hand.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-[15px] font-medium text-ink-soft leading-relaxed max-w-xl mx-auto"
          >
            Never miss an update. Stay connected on the go with real-time notifications,
            instant notice broadcasts, class chats, and attendance tracker widgets.
          </motion.p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mt-8 mb-10">
          <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as 'student' | 'teacher')}>
            <TabsList>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id} className="px-5 font-bold">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Main Content Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center max-w-4xl mx-auto">

          {/* Left Column: Details */}
          <div className="space-y-6 text-left">
            <AnimatePresence mode="wait">
              {activeTab === 'student' ? (
                <motion.div
                  key="student-details"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <Chip tone="sky">
                    Student / parent app
                  </Chip>
                  <h3 className="text-2xl font-bold text-ink">
                    Real-time campus tracker
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-ink">
                    Parents can track their child&apos;s attendance instantly, submit digital leave
                    requests, view upcoming exams, and access homework assignments directly.
                  </p>

                  <div className="space-y-3">
                    <div className={pointRow}>
                      <IconTile icon={ShieldCheck} accent="orange" size="sm" />
                      <span className="font-bold">Instant PTM alerts &amp; feedback loops</span>
                    </div>
                    <div className={pointRow}>
                      <IconTile icon={BellRing} accent="orange" size="sm" />
                      <span className="font-bold">Direct notice board notifications</span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="teacher-details"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <Chip tone="grape">
                    Teacher / admin app
                  </Chip>
                  <h3 className="text-2xl font-bold text-ink">
                    Effortless administration
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-ink">
                    Mark attendance within seconds, distribute homework, approve leaves,
                    and communicate directly with class parents without sharing personal phone numbers.
                  </p>

                  <div className="space-y-3">
                    <div className={pointRow}>
                      <IconTile icon={Sparkles} accent="orange" size="sm" />
                      <span className="font-bold">Send push alerts directly to parents</span>
                    </div>
                    <div className={pointRow}>
                      <IconTile icon={Smartphone} accent="orange" size="sm" />
                      <span className="font-bold">Subject-wise messaging dashboard</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Store badges */}
            <div className="pt-6 border-t border-line flex flex-wrap gap-3 items-center">
              <div className={storeBadge}>
                <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71,19.5C17.88,20.74,17,21.95,15.66,22c-1.31,0-1.72-.8-3.22-.8s-2,.78-3.25.8C7.89,22,7,20.75,6.13,19.5,4.39,17,3.07,12.38,4.86,9.28a5.51,5.51,0,0,1,4.68-2.82c1.28,0,2.49.89,3.28.89s2.21-.9,3.75-.75a5.16,5.16,0,0,1,4,2.2,5,5,0,0,0-2.43,4.3,4.89,4.89,0,0,0,3,4.5A13.41,13.41,0,0,1,18.71,19.5M16,4.87A4.75,4.75,0,0,0,17.13,1.5a4.89,4.89,0,0,0-3.19,1.63,4.5,4.5,0,0,0-1.15,3.22A4.18,4.18,0,0,0,16,4.87Z" />
                </svg>
                <div className="text-left leading-tight">
                  <p className="text-[11px] text-white/70 font-medium">iOS app</p>
                  <p className="text-sm font-bold">Coming soon</p>
                </div>
              </div>

              <div className={storeBadge}>
                <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5,3.06C4.78,3.06 4.57,3.18 4.47,3.38L12.77,11.68L17.39,7.06L5.38,3.13C5.26,3.09 5.13,3.06 5,3.06M3.66,4.24C3.56,4.45 3.5,4.71 3.5,5V19C3.5,19.29 3.56,19.55 3.66,19.76L12.06,11.36L3.66,4.24M18.84,7.84L13.47,12.07L18.84,16.27C19.26,15.82 19.5,15.19 19.5,14.5V9.5C19.5,8.81 19.26,8.18 18.84,7.84M12.77,12.38L4.47,20.68C4.57,20.88 4.78,21 5,21C5.13,21 5.26,20.97 5.38,20.93L17.39,17L12.77,12.38Z" />
                </svg>
                <div className="text-left leading-tight">
                  <p className="text-[11px] text-white/70 font-medium">Android app</p>
                  <p className="text-sm font-bold">Coming soon</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 3D slanted phone mockup */}
          <div
            className="relative flex justify-center items-center py-6"
            style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
          >
            <motion.div
              key={activeTab}
              style={{ transformStyle: 'preserve-3d' }}
              initial={{
                opacity: 0,
                rotateY: activeTab === 'student' ? -35 : 35,
                scale: 0.9
              }}
              animate={{
                opacity: 1,
                rotateY: activeTab === 'student' ? -15 : 15,
                rotateX: 10,
                rotateZ: activeTab === 'student' ? -2 : 2,
                scale: 1
              }}
              transition={{ type: 'spring', stiffness: 100, damping: 18 }}
              className="relative z-10"
            >
              <SmartestPhoneMockup role={activeTab} />
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
