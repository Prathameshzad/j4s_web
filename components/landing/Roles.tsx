'use client';

import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCalmMotion } from './useCalmMotion';
import { Backpack, Building2, Check, GraduationCap, HeartHandshake } from 'lucide-react';
import { IconTile } from '@/component/ui/CustomUI';

type Accent = 'orange' | 'sky' | 'berry' | 'grape';

/** Role colours match the mobile account switcher (design-system/README.md). */
const ROLES: {
  key: string;
  label: string;
  icon: typeof Backpack;
  accent: Accent;
  where: string;
  lead: string;
  points: string[];
}[] = [
  {
    key: 'teacher',
    label: 'Teachers',
    icon: GraduationCap,
    accent: 'grape',
    where: 'Mobile app and web',
    lead: 'Less register work, more teaching.',
    points: [
      'Mark attendance for your class, or for each lecture',
      'Post homework with files, then grade what comes back',
      'Enter exam marks by hand or from a file',
      'Send notices and talk to class groups',
      'Approve student leave and apply for your own',
    ],
  },
  {
    key: 'student',
    label: 'Students',
    icon: Backpack,
    accent: 'sky',
    where: 'Mobile app and web',
    lead: 'Everything for the day, in one place.',
    points: [
      'See today’s timetable and what homework is due',
      'Submit homework straight from the phone',
      'Check attendance and exam results',
      'Ask questions in subject groups',
      'Apply for leave',
    ],
  },
  {
    key: 'parent',
    label: 'Parents',
    icon: HeartHandshake,
    accent: 'berry',
    where: 'Mobile app and web',
    lead: 'Know how your child’s day went, without calling the school.',
    points: [
      'Get a notification when your child is absent',
      'Follow homework, notices and results',
      'Download the report card as a PDF',
      'Talk to the class teacher in the parent group',
      'Switch between your children in one tap',
    ],
  },
  {
    key: 'office',
    label: 'School office',
    icon: Building2,
    accent: 'orange',
    where: 'Web portal',
    lead: 'Run the whole school from one screen.',
    points: [
      'Import classes, staff, students and timetable from spreadsheets',
      'Run exams, from setup to published results',
      'Send notices to the whole school or chosen classes',
      'Approve staff leave and ID card photos',
      'Watch attendance trends on the dashboard',
    ],
  },
];

const ACTIVE: Record<Accent, string> = {
  orange: 'border-brand bg-brand-soft',
  sky: 'border-sky bg-sky-soft',
  berry: 'border-berry bg-berry-soft',
  grape: 'border-grape bg-grape-soft',
};
const CHECK: Record<Accent, string> = {
  orange: 'bg-brand',
  sky: 'bg-sky',
  berry: 'bg-berry',
  grape: 'bg-grape',
};

export default function Roles() {
  const [current, setCurrent] = useState(0);
  const reduceMotion = useCalmMotion();
  const id = useId();
  const role = ROLES[current];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (current + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + ROLES.length) % ROLES.length;
    setCurrent(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <section id="roles" className="border-t border-line bg-surface-alt py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-brand">For everyone in the school</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">One app. Four different days.</h2>
          <p className="mt-5 text-base leading-relaxed text-ink-soft sm:text-lg">
            Each person sees only what they need. One phone number can hold several profiles, so a teacher who is also a
            parent logs in once.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[320px_1fr]">
          <div role="tablist" aria-orientation="vertical" aria-label="Who uses Shiksha Disha" className="grid grid-cols-2 gap-2 lg:grid-cols-1" onKeyDown={onKey}>
            {ROLES.map((r, i) => {
              const selected = i === current;
              return (
                <button
                  key={r.key}
                  id={`${id}-tab-${i}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`${id}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setCurrent(i)}
                  className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-4 ${
                    selected ? ACTIVE[r.accent] : 'border-line-strong bg-white hover:border-ink'
                  }`}
                >
                  <IconTile icon={r.icon} accent={r.accent} size="md" className={selected ? '!bg-white' : ''} />
                  <span>
                    <span className="block text-[15px] font-bold text-ink">{r.label}</span>
                    <span className="hidden text-xs text-muted-ink sm:block">{r.where}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${current}`}
            className="rounded-2xl border border-line-strong bg-white p-7 sm:p-10"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={role.key}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-sm font-medium text-muted-ink">{role.where}</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{role.lead}</h3>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                  {role.points.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
                      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${CHECK[role.accent]}`}>
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
