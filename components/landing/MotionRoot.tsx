'use client';

import { MotionConfig } from 'framer-motion';

/** Framer Motion drops movement (keeps fades) for visitors who ask for reduced motion. */
export default function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
