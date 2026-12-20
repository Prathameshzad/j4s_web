'use client';

import { motion } from 'framer-motion';
import { Settings, User, Heart, ArrowRight, Sparkles, BookOpen } from 'lucide-react';

const roles = [
  {
    id: 'admin',
    title: 'Administration',
    subtitle: 'Ecosystem core',
    description: 'Central controls for school management. Manages admissions, staff rosters, leaves approval, and portal security controls.',
    icon: Settings,
    color: 'bg-brand-soft text-brand',
    colorText: 'text-brand-deep',
    flow: 'Broadcasts notifications & policies'
  },
  {
    id: 'teacher',
    title: 'Teachers',
    subtitle: 'Academic lead',
    description: 'Classroom operators. Track digital attendance, post daily assignments, host chat channels, and share notice boards.',
    icon: BookOpen,
    color: 'bg-grape-soft text-grape',
    colorText: 'text-grape',
    flow: 'Shares tasks & schedules grades'
  },
  {
    id: 'student',
    title: 'Students',
    subtitle: 'Primary learner',
    description: 'Active learners. Participate in class chat streams, submit assignments, track schedules, and request leave.',
    icon: User,
    color: 'bg-sky-soft text-sky',
    colorText: 'text-sky-600',
    flow: 'Submits assignments & requests leave'
  },
  {
    id: 'parent',
    title: 'Parents',
    subtitle: 'Connected guardian',
    description: 'Home guardians. Track real-time attendance, receive PTM notifications, submit leave updates, and review grades.',
    icon: Heart,
    color: 'bg-berry-soft text-berry',
    colorText: 'text-berry',
    flow: 'Monitors attendance & leaves'
  }
];

export default function Ecosystem() {
  return (
    <section id="ecosystem" className="py-24 bg-white overflow-hidden relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-text"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span>Product experience</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-3xl font-bold tracking-tight text-ink sm:text-5xl"
          >
            A unified educational <br />
            <span className="text-brand">connected ecosystem</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-5 text-base font-medium text-ink-soft sm:text-lg"
          >
            Watch how data, communication, and updates flow seamlessly between parents,
            students, teachers, and administrators.
          </motion.p>
        </div>

        {/* Desktop Connected Layout */}
        <div className="relative mt-12">

          {/* Animated flow line (desktop) */}
          <div className="hidden lg:block absolute inset-0 -z-10 pointer-events-none w-full h-full">
            <svg className="w-full h-full min-h-[300px]" viewBox="0 0 1200 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M 150 150 C 250 80, 350 80, 450 150 C 550 220, 650 220, 750 150 C 850 80, 950 80, 1050 150"
                    stroke="#E8702A"
                    strokeOpacity="0.35"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="12, 12"
                    className="animate-flow-dash"
              />
            </svg>
            <style>{`
              @keyframes flowDashOffset {
                to {
                  stroke-dashoffset: -120;
                }
              }
              .animate-flow-dash {
                animation: flowDashOffset 6s linear infinite;
              }
            `}</style>
          </div>

          {/* Role cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((role, index) => (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="group relative rounded-2xl border border-line-strong bg-white p-7 transition-colors hover:border-line-strong"
              >
                {/* Icon chip */}
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${role.color}`}>
                  <role.icon className="h-6 w-6" />
                </div>

                <div className="mt-5">
                  <span className={`text-xs font-bold ${role.colorText}`}>
                    {role.subtitle}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-ink">
                    {role.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-ink">
                    {role.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-line flex items-center justify-between text-xs font-bold text-ink-soft">
                  <span className="group-hover:text-brand transition-colors">
                    {role.flow}
                  </span>
                  <ArrowRight className="h-4 w-4 text-faint group-hover:text-brand group-hover:translate-x-1 transition-all" />
                </div>
              </motion.div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
