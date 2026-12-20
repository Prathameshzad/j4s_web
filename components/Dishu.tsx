"use client";

import { LottieSvg } from "lottie-react";

/**
 * Dishu – the Shiksha Disha owl. Same animations as the mobile app
 * (public/lottie/mascot-*.json). See design-system/README.md → Mascot.
 *
 *  wave  – greetings, welcome cards, login, empty states
 *  cheer – success / celebration moments
 */
export type DishuMood = "wave" | "cheer";

type Props = {
  mood?: DishuMood;
  size?: number;
  loop?: boolean;
  className?: string;
  label?: string;
};

export default function Dishu({ mood = "wave", size = 120, loop = false, className = "", label = "Dishu the owl" }: Props) {
  return (
    <LottieSvg
      src={`/lottie/mascot-${mood}.json`}
      autoplay
      // WCAG 2.2.2: motion that lasts over 5s needs a pause control, so Dishu plays
      // once (wave 3s, cheer 2s) and rests; loop adds a single replay of the short cheer only.
      loop={loop && mood === 'cheer' ? 1 : false}
      role="img"
      aria-label={label}
      className={`shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Empty state with the owl – use instead of bare "No data" text. */
export function DishuEmpty({ title, message, action, size = 112, className = "" }: { title: string; message?: string; action?: React.ReactNode; size?: number; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${size < 90 ? "py-6 px-4" : "py-12 px-6"} ${className}`}>
      <Dishu size={size} />
      <p className="mt-2 text-base font-bold text-ink">{title}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-muted-ink">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
