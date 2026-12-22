'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCalmMotion } from './useCalmMotion';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  KeyRound,
  Megaphone,
  MessagesSquare,
  Monitor,
  Pause,
  Play,
  Smartphone,
  Trophy,
} from 'lucide-react';
import Dishu from '@/components/Dishu';
import { Button, IconTile, buttonClasses } from '@/component/ui/CustomUI';

type Accent = 'orange' | 'sky' | 'mint' | 'berry' | 'sun' | 'grape';

/** One parent's day in the app – the same feature colours as everywhere else (lib/theme FEATURE). */
const FEED: { time: string; icon: typeof BookOpen; accent: Accent; title: string; text: string; tag: string }[] = [
  { time: '8:10 AM', icon: ClipboardCheck, accent: 'berry', title: 'Attendance marked', text: 'Aarav is present today.', tag: 'Class 7A' },
  { time: '11:30 AM', icon: BookOpen, accent: 'sun', title: 'New homework', text: 'Fractions worksheet, due Friday.', tag: 'Maths' },
  { time: '1:15 PM', icon: Megaphone, accent: 'orange', title: 'Notice from school', text: 'Annual day practice on Saturday.', tag: 'Office' },
  { time: '4:30 PM', icon: MessagesSquare, accent: 'sky', title: 'Ms. Patil replied', text: 'Yes, bring the project on Monday.', tag: 'Parent group' },
  { time: '6:00 PM', icon: Trophy, accent: 'sky', title: 'Results published', text: 'Unit test 2: 86%. Report card ready.', tag: 'Exams' },
];

const TICK_MS = 1900;
// After the last card, hold the full day for a few ticks before starting again.
const CYCLE = FEED.length + 3;

const ROLES: { label: string; accent: Accent }[] = [
  { label: 'Teachers', accent: 'grape' },
  { label: 'Students', accent: 'sky' },
  { label: 'Parents', accent: 'berry' },
  { label: 'School office', accent: 'orange' },
];

const DOT: Record<Accent, string> = {
  orange: 'bg-brand',
  sky: 'bg-sky',
  mint: 'bg-mint',
  berry: 'bg-berry',
  sun: 'bg-sun',
  grape: 'bg-grape',
};

function SchoolDayPhone() {
  const reduceMotion = useCalmMotion();
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (reduceMotion || !playing) return;
    const id = setInterval(() => setStep((s) => (s % CYCLE) + 1), TICK_MS);
    return () => clearInterval(id);
  }, [reduceMotion, playing]);

  const visible = reduceMotion ? FEED.length : Math.min(step, FEED.length);
  const items = FEED.slice(0, visible).reverse();
  const clock = FEED[visible - 1]?.time ?? '7:45 AM';
  // The greeting follows the phone's clock, as it does in the app.
  const greeting = clock.endsWith('AM') ? 'Good morning' : Number(clock.split(':')[0]) < 5 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="relative mx-auto w-[300px]">
      {/* Dishu sits on the phone */}
      <div className="absolute -right-3 -top-[92px] sm:-right-16 z-20 flex items-end">
        <span className="mb-14 mr-[-6px] rounded-2xl rounded-br-sm border border-line-strong bg-white px-3 py-1.5 text-xs font-bold text-ink-soft shadow-sm">
          Aarav&apos;s day, live
        </span>
        <Dishu size={104} />
      </div>

      <div
        className="relative h-[600px] overflow-hidden rounded-[2.75rem] border-[10px] border-ink bg-surface-alt shadow-[0_30px_60px_-30px_rgba(34,34,34,0.45)]"
        role="img"
        aria-label="The Shiksha Disha parent app showing a school day: attendance, homework, a notice, a chat reply and exam results"
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-bold text-ink">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={clock}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="tabular-nums"
            >
              {clock}
            </motion.span>
          </AnimatePresence>
          <span className="h-4 w-16 rounded-full bg-ink" />
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-[2px] bg-ink" />
            <span className="h-2 w-5 rounded-[3px] border border-ink" />
          </span>
        </div>

        <div className="px-3.5 pt-3" aria-hidden="true">
          {/* Welcome card – mirrors the mobile home header */}
          <div className="relative overflow-hidden rounded-2xl bg-brand p-4 text-white">
            <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
            <p className="relative text-[11px] font-medium text-white/85">{greeting}</p>
            <p className="relative text-[17px] font-bold leading-tight">Meera Sharma</p>
            <div className="relative mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[9px] text-brand-deep">AS</span>
              Aarav · Class 7A
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between px-1">
            <p className="text-[13px] font-bold text-ink">Today</p>
            <p className="text-[11px] font-medium text-muted-ink">{visible} {visible === 1 ? 'update' : 'updates'}</p>
          </div>

          <ul className="mt-2 space-y-2">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.li
                  key={item.title}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: -14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="flex items-start gap-2.5 rounded-xl border border-line bg-white p-2.5"
                >
                  <IconTile icon={item.icon} accent={item.accent} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[12px] font-bold text-ink">{item.title}</p>
                      <span className="shrink-0 text-[10px] font-medium tabular-nums text-faint">{item.time}</span>
                    </div>
                    <p className="text-[11px] leading-snug text-muted-ink">{item.text}</p>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        {/* Tab bar */}
        <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-around rounded-2xl border border-line bg-white py-2.5" aria-hidden="true">
          {(['orange', 'berry', 'sky', 'grape'] as Accent[]).map((a, i) => (
            <span key={a} className={`h-1.5 rounded-full ${i === 0 ? `w-6 ${DOT[a]}` : 'w-1.5 bg-line-strong'}`} />
          ))}
        </div>
      </div>

      {/* WCAG 2.2.2 – moving content needs a pause control */}
      {!reduceMotion && (
        <div className="mt-4 flex justify-center">
          <Button
            type="button"
            variant="muted"
            size="xs"
            onClick={() => setPlaying((p) => !p)}
            leftIcon={playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          >
            {playing ? 'Pause the demo' : 'Play the demo'}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Hero() {

  return (
    <section className="relative overflow-hidden bg-white">
      {/* Notebook dot grid, fading out */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-0 opacity-70 [mask-image:radial-gradient(ellipse_at_70%_35%,black,transparent_70%)]"
        style={{ backgroundImage: 'radial-gradient(#dddddd 1px, transparent 1px)', backgroundSize: '22px 22px' }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:pb-28 lg:pt-20">
        <div>
          <p
           
            className="inline-flex items-center gap-2 rounded-full border border-brand-tint bg-brand-soft px-3.5 py-1.5 text-xs font-bold text-brand-text"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            School management for Indian schools
          </p>

          <h1
           
            className="mt-6 text-[2.75rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-[4.25rem]"
          >
            Every school day,
            <br />
            <span className="text-brand">in one calm app.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Attendance, homework, notices, exams and chat for teachers, students and parents. Your school office
            runs it from the web; everyone else has it in their pocket.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="#contact" className={buttonClasses({ size: 'lg', className: 'group' })}>
              Book a free demo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="#day" className={buttonClasses({ variant: 'outline', size: 'lg', className: '!border-line-strong' })}>
              Follow a school day
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-ink">
            {[
              { icon: Monitor, text: 'Web portal' },
              { icon: Smartphone, text: 'Mobile app' },
              { icon: KeyRound, text: 'Login with OTP, no passwords' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>

          <div className="mt-12 border-t border-line pt-6">
            <p className="text-xs font-medium text-muted-ink">Made for the whole school</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <Link
                  key={r.label}
                  href="#roles"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-3.5 py-1.5 text-sm font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  <span className={`h-2 w-2 rounded-full ${DOT[r.accent]}`} />
                  {r.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-16 lg:pt-10">
          <SchoolDayPhone />
        </div>
      </div>
    </section>
  );
}
