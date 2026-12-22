'use client';

import { motion } from 'framer-motion';
import { useCalmMotion } from './useCalmMotion';
import { FileSpreadsheet, ListChecks, Smartphone } from 'lucide-react';
import Dishu from '@/components/Dishu';
import { IconTile } from '@/component/ui/CustomUI';

const STEPS = [
  {
    icon: FileSpreadsheet,
    title: 'Share your lists',
    text: 'Classes, staff, students with their parents, and the timetable, as spreadsheets. You can also add them by hand.',
  },
  {
    icon: ListChecks,
    title: 'We check every row',
    text: 'Each upload is reviewed before it goes live. Mistakes are fixed, or sent back with a reason.',
  },
  {
    icon: Smartphone,
    title: 'Everyone logs in',
    text: 'Teachers, students and parents open the app and log in with the phone number the school gave us.',
  },
];

export default function GoingLive() {
  const reduceMotion = useCalmMotion();

  return (
    <section id="going-live" className="border-t border-line bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-brand">Going live</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">From spreadsheets to a working school app.</h2>
        </div>

        <ol className="mt-14 grid gap-4 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="relative rounded-2xl border border-line-strong bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <IconTile icon={s.icon} accent="orange" size="md" />
                <span className="text-sm font-bold tabular-nums text-faint">Step {i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{s.text}</p>
            </motion.li>
          ))}

          <motion.li
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.4, delay: 0.24 }}
            className="flex flex-col items-center justify-center rounded-2xl bg-brand p-6 text-center text-white"
          >
            <div className="rounded-full bg-white p-1">
              <Dishu size={88} mood="cheer" />
            </div>
            <p className="mt-4 text-lg font-bold">Your school is live</p>
            <p className="mt-1 text-sm text-white/85">Dishu says hi to every new user.</p>
          </motion.li>
        </ol>
      </div>
    </section>
  );
}
