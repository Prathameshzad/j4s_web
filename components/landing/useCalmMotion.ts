'use client';

import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'framer-motion';

const noSubscribe = () => () => {};

/**
 * True when the visitor asked for reduced motion – but only once hydrated:
 * the server snapshot is false, so the server HTML and the first client render always match.
 */
export function useCalmMotion() {
  const prefersReduced = useReducedMotion();
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  return hydrated && !!prefersReduced;
}
