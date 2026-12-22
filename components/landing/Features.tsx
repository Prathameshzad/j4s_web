'use client';

import { motion } from 'framer-motion';
import { useCalmMotion } from './useCalmMotion';
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileHeart,
  IdCard,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessagesSquare,
  Repeat,
  Trophy,
  Users,
} from 'lucide-react';
import { IconTile } from '@/component/ui/CustomUI';

type Accent = 'orange' | 'sky' | 'mint' | 'berry' | 'sun' | 'grape';

/** Feature colours follow lib/theme FEATURE, the same as the apps. */
const FEATURES: { icon: typeof BookOpen; accent: Accent; title: string; text: string; wide?: boolean }[] = [
  {
    icon: ClipboardCheck,
    accent: 'berry',
    title: 'Attendance',
    text: 'Day-wise or lecture-wise, your choice. Parents of absent students get a notification, and the office sees a 30-day trend.',
    wide: true,
  },
  {
    icon: BookOpen,
    accent: 'sun',
    title: 'Homework',
    text: 'Assign to a class or chosen students, collect submissions, grade with feedback. Reminders go out before the due date.',
  },
  {
    icon: Megaphone,
    accent: 'orange',
    title: 'Notices',
    text: 'To teachers, parents or students, for the whole school or chosen classes, with attachments.',
  },
  {
    icon: Trophy,
    accent: 'sky',
    title: 'Exams and report cards',
    text: 'Subjects, passing marks, mark entry, results, class analytics and a PDF report card, published when you decide.',
    wide: true,
  },
  {
    icon: MessagesSquare,
    accent: 'sky',
    title: 'Chat',
    text: 'Subject groups and a parent–teacher group for every class, live.',
  },
  {
    icon: CalendarDays,
    accent: 'mint',
    title: 'Timetable',
    text: 'Every lecture for every class and teacher. Upload it in bulk or build it by hand.',
  },
  {
    icon: FileHeart,
    accent: 'grape',
    title: 'Leave',
    text: 'Students, parents and staff apply. The right person approves.',
  },
  {
    icon: IdCard,
    accent: 'grape',
    title: 'ID cards',
    text: 'Students and staff upload a photo, the school approves it, and the card uses your school’s colours.',
  },
  {
    icon: LayoutDashboard,
    accent: 'orange',
    title: 'School dashboard',
    text: 'The office sees totals, today’s attendance and pending leave at a glance.',
  },
  {
    icon: LifeBuoy,
    accent: 'sky',
    title: 'Support',
    text: 'Anyone can raise a ticket and follow it until it is resolved.',
  },
];

const SMALL_THINGS = [
  { icon: KeyRound, text: 'Login with an OTP on the phone. No passwords to forget.' },
  { icon: Users, text: 'Parents with more than one child switch between them in one tap.' },
  { icon: Repeat, text: 'One phone number can be a teacher at one school and a parent at another.' },
];

export default function Features() {
  const reduceMotion = useCalmMotion();

  return (
    <section id="features" className="border-t border-line bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-brand">Features</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">Everything a school runs on, already connected.</h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-ink-soft">
            Mark attendance once and the parent hears about it. Publish results once and every family sees them.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.article
              key={f.title}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}
              className={`group rounded-2xl border border-line-strong bg-white p-6 transition-colors hover:border-ink ${
                f.wide ? 'lg:col-span-2' : ''
              }`}
            >
              <IconTile icon={f.icon} accent={f.accent} size="md" />
              <h3 className="mt-5 text-lg font-bold text-ink">{f.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{f.text}</p>
            </motion.article>
          ))}

        </div>

        <ul className="mt-6 grid gap-4 rounded-2xl border border-line-strong p-6 sm:grid-cols-3">
          {SMALL_THINGS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
