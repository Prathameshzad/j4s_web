'use client';

import { motion, Variants } from 'framer-motion';
import {
  Users,
  BookOpen,
  Calendar,
  MessageSquare,
  Bell,
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const features = [
  {
    title: 'Real-time attendance',
    description: 'Track student and staff attendance instantly with real-time digital logs. Parents receive instant notification of check-ins to ensure transparency and safety.',
    icon: Calendar,
    color: 'bg-sky-soft text-sky',
    gridSpan: 'sm:col-span-2',
    accentText: 'Most popular'
  },
  {
    title: 'Notice management',
    description: 'Broadcast important announcements and digital notices to students and parents instantly, replacing paper circulars.',
    icon: Bell,
    color: 'bg-brand-soft text-brand',
    gridSpan: 'sm:col-span-1'
  },
  {
    title: 'Subject chat groups',
    description: 'Dedicated group chats for every subject to foster better learning, question solving, and active communication.',
    icon: MessageSquare,
    color: 'bg-mint-soft text-mint',
    gridSpan: 'sm:col-span-1'
  },
  {
    title: 'PTM & parent groups',
    description: 'Direct and organized communication channels between parents and teachers, eliminating the noise of generic social chat applications.',
    icon: Users,
    color: 'bg-berry-soft text-berry',
    gridSpan: 'sm:col-span-1'
  },
  {
    title: 'Leave management',
    description: 'Easy-to-use digital leave application and approval system for students and staff. Track leave histories seamlessly.',
    icon: FileText,
    color: 'bg-grape-soft text-grape',
    gridSpan: 'sm:col-span-1'
  },
  {
    title: 'Systematic assignments',
    description: 'Subject-wise assignment distribution, homework tracking, and grade returns without the clutter. Students submit digital attachments directly within the portal.',
    icon: BookOpen,
    color: 'bg-sun-soft text-sun',
    gridSpan: 'sm:col-span-2',
    accentText: 'Future-ready'
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
};

export default function Features() {
  return (
    <section id="features" className="py-24 bg-surface-alt overflow-hidden relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-white px-4 py-1.5 text-xs font-bold text-brand-deep"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span>Everything you need</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-3xl font-bold tracking-tight text-ink sm:text-5xl"
          >
            Smartest features for <br />
            <span className="text-brand">modern education</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-5 text-base font-medium text-ink-soft sm:text-lg"
          >
            Built with cutting-edge SaaS technology to make school administration seamless,
            transparent, and highly efficient.
          </motion.p>
        </div>

        {/* Bento Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              whileHover={{ y: -4 }}
              className={`group relative rounded-2xl border border-line-strong bg-white p-7 transition-colors duration-200 hover:border-line-strong ${feature.gridSpan}`}
            >
              {feature.accentText && (
                <span className="absolute top-6 right-6 inline-flex items-center rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand-text">
                  {feature.accentText}
                </span>
              )}

              {/* Icon chip */}
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.color}`}>
                <feature.icon className="h-5 w-5" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-ink">
                {feature.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-ink max-w-xl">
                {feature.description}
              </p>

              <div className="mt-5 flex items-center gap-1.5 text-sm font-bold text-brand opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all duration-200 cursor-pointer">
                <span>Learn how it works</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
