'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCalmMotion } from './useCalmMotion';
import {
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  FileHeart,
  Megaphone,
  MessagesSquare,
  Paperclip,
  Trophy,
} from 'lucide-react';
import Dishu from '@/components/Dishu';
import { IconTile } from '@/component/ui/CustomUI';

type Accent = 'orange' | 'sky' | 'mint' | 'berry' | 'sun' | 'grape';

const ROLE_CHIP: Record<string, string> = {
  Teacher: 'bg-grape-soft text-grape-text',
  Student: 'bg-sky-soft text-sky-text',
  Parent: 'bg-berry-soft text-berry-text',
  'School office': 'bg-brand-soft text-brand-text',
};

const STUDENTS = [
  { i: 'AS', s: 'P' },
  { i: 'RK', s: 'P' },
  { i: 'NJ', s: 'A' },
  { i: 'PM', s: 'P' },
  { i: 'VD', s: 'P' },
  { i: 'SK', s: 'P' },
];

/** Small, honest pictures of each screen. */
function Preview({ kind }: { kind: string }) {
  switch (kind) {
    case 'timetable':
      return (
        <div className="grid grid-cols-3 gap-2 text-[12px]">
          {[
            ['8:45', 'Maths', '7A'],
            ['9:30', 'Science', '8B'],
            ['10:15', 'Maths', '6C'],
          ].map(([t, s, c]) => (
            <div key={t} className="rounded-xl border border-mint-tint bg-mint-soft px-3 py-2">
              <p className="font-bold tabular-nums text-mint-text">{t} AM</p>
              <p className="text-ink-soft">
                {s} · {c}
              </p>
            </div>
          ))}
        </div>
      );
    case 'attendance':
      return (
        <div className="flex flex-wrap gap-2">
          {STUDENTS.map((st) => (
            <span
              key={st.i}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[12px] font-bold ${
                st.s === 'P' ? 'border-mint-tint bg-mint-soft text-mint-text' : 'border-berry-tint bg-berry-soft text-berry-text'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[9px] text-ink-soft">{st.i}</span>
              {st.s === 'P' ? 'Present' : 'Absent'}
            </span>
          ))}
        </div>
      );
    case 'homework':
      return (
        <div className="flex items-center justify-between rounded-xl border border-line bg-surface-alt px-3 py-2.5 text-[12px]">
          <span className="flex items-center gap-2 font-bold text-ink">
            <Paperclip className="h-3.5 w-3.5 text-muted-ink" aria-hidden="true" />
            fractions-worksheet.pdf
          </span>
          <span className="font-bold text-sun-text">28 of 32 submitted</span>
        </div>
      );
    case 'notice':
      return (
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold">
          <span className="text-muted-ink">Sent to</span>
          {['Parents', 'Class 5', 'Class 6', 'Class 7'].map((t) => (
            <span key={t} className="rounded-full border border-brand-tint bg-brand-soft px-2.5 py-1 text-brand-text">
              {t}
            </span>
          ))}
          <span className="text-muted-ink">· push, app and email</span>
        </div>
      );
    case 'chat':
      return (
        <div className="space-y-2 text-[12px]">
          <p className="w-fit max-w-[80%] rounded-2xl rounded-bl-sm bg-surface-alt px-3 py-2 text-ink-soft">
            Does the science project need a model too?
          </p>
          <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-sky px-3 py-2 font-medium text-white">
            Yes, bring it on Monday. Chart paper is enough.
          </p>
        </div>
      );
    case 'leave':
      return (
        <div className="flex items-center justify-between rounded-xl border border-line bg-surface-alt px-3 py-2.5 text-[12px]">
          <span className="font-bold text-ink">Aarav · Tomorrow · Family function</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-mint-soft px-2 py-0.5 font-bold text-mint-text">
            <Check className="h-3 w-3" aria-hidden="true" />
            Approved
          </span>
        </div>
      );
    case 'results':
      return (
        <div className="space-y-2 text-[12px]">
          {[
            ['Maths', 92],
            ['Science', 84],
            ['English', 81],
          ].map(([s, m]) => (
            <div key={s as string} className="flex items-center gap-3">
              <span className="w-16 font-bold text-ink-soft">{s}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-alt">
                <span className="block h-full rounded-full bg-sky" style={{ width: `${m}%` }} />
              </span>
              <span className="w-8 text-right font-bold tabular-nums text-ink">{m}</span>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

const MOMENTS: {
  time: string;
  kind: string;
  feature: string;
  icon: typeof BookOpen;
  accent: Accent;
  title: string;
  text: string;
  who: string[];
  dishu: string;
}[] = [
  {
    time: '7:50 AM',
    kind: 'timetable',
    feature: 'Timetable',
    icon: CalendarDays,
    accent: 'mint',
    title: 'Teachers know where to be',
    text: 'Every teacher opens the app to today’s lectures, by class and time. Students and parents see their class timetable.',
    who: ['Teacher', 'Student', 'Parent'],
    dishu: 'First bell soon!',
  },
  {
    time: '8:10 AM',
    kind: 'attendance',
    feature: 'Attendance',
    icon: ClipboardCheck,
    accent: 'berry',
    title: 'Attendance, marked from the phone',
    text: 'The class teacher marks the day, or each lecture if your school works that way. Parents of absent students get a notification.',
    who: ['Teacher', 'Parent'],
    dishu: 'Parents are told about absences.',
  },
  {
    time: '11:30 AM',
    kind: 'homework',
    feature: 'Homework',
    icon: BookOpen,
    accent: 'sun',
    title: 'Homework goes out, and comes back',
    text: 'Teachers assign work to a class or chosen students, with files. Students submit from the app, and teachers grade with feedback.',
    who: ['Teacher', 'Student'],
    dishu: 'Reminders go out before the due date.',
  },
  {
    time: '1:15 PM',
    kind: 'notice',
    feature: 'Notices',
    icon: Megaphone,
    accent: 'orange',
    title: 'One notice, the right people',
    text: 'The office sends a notice to the whole school or chosen classes, for teachers, parents or students, with attachments.',
    who: ['School office', 'Parent'],
    dishu: 'No more lost paper notices.',
  },
  {
    time: '4:30 PM',
    kind: 'chat',
    feature: 'Chat',
    icon: MessagesSquare,
    accent: 'sky',
    title: 'Parents talk to teachers, in one place',
    text: 'Every class gets subject groups and a parent–teacher group, live, with unread counts. No personal numbers shared.',
    who: ['Parent', 'Teacher', 'Student'],
    dishu: 'Quick question? Ask here.',
  },
  {
    time: '6:00 PM',
    kind: 'leave',
    feature: 'Leave',
    icon: FileHeart,
    accent: 'grape',
    title: 'Leave in two taps',
    text: 'A parent applies for tomorrow, and the class teacher approves. Teachers apply for their own leave to the school office.',
    who: ['Parent', 'Teacher', 'School office'],
    dishu: 'Approved before dinner.',
  },
  {
    time: 'Exam week',
    kind: 'results',
    feature: 'Exams',
    icon: Trophy,
    accent: 'sky',
    title: 'Results, published when you say so',
    text: 'Set subjects and passing marks, let teachers enter marks, then publish. Students and parents see results and download the report card PDF.',
    who: ['School office', 'Teacher', 'Parent'],
    dishu: 'Well done, Aarav!',
  },
];

export default function DayTimeline() {
  const [active, setActive] = useState(0);
  const reduceMotion = useCalmMotion();
  const now = MOMENTS[active];

  return (
    <section id="day" className="border-t border-line bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-brand">A school day</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">From the first bell to the report card.</h2>
          <p className="mt-5 text-base leading-relaxed text-ink-soft sm:text-lg">
            Scroll through one ordinary day at a school on Shiksha Disha, and see who does what.
          </p>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-[340px_1fr] lg:gap-16">
          {/* Sticky clock */}
          <div className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-line-strong bg-white p-7">
              <p className="text-xs font-medium text-muted-ink">Right now</p>
              <div className="mt-1 h-[64px] overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={now.time}
                    initial={reduceMotion ? false : { y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduceMotion ? undefined : { y: -40, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-5xl font-bold tabular-nums tracking-tight text-ink"
                  >
                    {now.time}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <IconTile icon={now.icon} accent={now.accent} size="sm" />
                <span className="text-sm font-bold text-ink">{now.feature}</span>
              </div>

              <ol className="mt-7 space-y-2.5" aria-label="Moments of the day">
                {MOMENTS.map((m, i) => (
                  <li key={m.time} className="flex items-center gap-3 text-sm">
                    <span
                      className={`h-2 w-2 rounded-full transition-colors ${
                        i < active ? 'bg-ink' : i === active ? 'bg-brand ring-4 ring-brand-soft' : 'bg-line-strong'
                      }`}
                    />
                    <span className={`tabular-nums ${i === active ? 'font-bold text-ink' : 'text-muted-ink'}`}>{m.time}</span>
                    <span className={i === active ? 'font-medium text-ink-soft' : 'text-faint'}>{m.feature}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-7 flex items-end gap-1 border-t border-line pt-5">
                <Dishu size={72} mood={active === MOMENTS.length - 1 ? 'cheer' : 'wave'} key={active === MOMENTS.length - 1 ? 'cheer' : 'wave'} />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={now.dishu}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-6 rounded-2xl rounded-bl-sm border border-line-strong bg-white px-3 py-1.5 text-xs font-bold text-ink-soft"
                  >
                    {now.dishu}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Moments */}
          <ol className="relative space-y-6 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-px before:bg-line lg:before:hidden">
            {MOMENTS.map((m, i) => (
              <motion.li
                key={m.time}
                onViewportEnter={() => setActive(i)}
                viewport={{ amount: 0.6 }}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className={`relative rounded-2xl border bg-white p-6 transition-colors sm:p-7 ${
                  i === active ? 'border-ink' : 'border-line-strong'
                }`}
              >
                <div className="flex items-start gap-4">
                  <IconTile icon={m.icon} accent={m.accent} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm font-bold tabular-nums text-brand">{m.time}</span>
                      <span className="text-sm text-faint">·</span>
                      <span className="text-sm font-medium text-muted-ink">{m.feature}</span>
                    </div>
                    <h3 className="mt-1 text-xl font-bold tracking-tight text-ink">{m.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{m.text}</p>
                    <div className="mt-4">
                      <Preview kind={m.kind} />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {m.who.map((w) => (
                        <span key={w} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ROLE_CHIP[w]}`}>
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
