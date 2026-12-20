import React from 'react';
import '../ui.css';
import { ACCENT, statusAccent } from '@/lib/theme';

// Semantic variants → mobile accents (REJECTED/ABSENT are berry on mobile, not red).
const VARIANT_ACCENT = {
  success: 'mint', error: 'berry', danger: 'berry', warning: 'sun', info: 'sky', primary: 'orange',
  orange: 'orange', sky: 'sky', mint: 'mint', berry: 'berry', sun: 'sun', grape: 'grape',
};

/**
 * Mirrors mobile Badge (Bits.tsx): pill, soft accent background, accent text, 12px medium.
 * Pass `status` (e.g. "APPROVED") to colour it exactly like mobile `statusAccent`.
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {'success' | 'error' | 'danger' | 'warning' | 'info' | 'neutral' | 'primary' | 'outline' | 'orange' | 'sky' | 'mint' | 'berry' | 'sun' | 'grape'} [props.variant]
 * @param {string} [props.status]
 * @param {boolean} [props.solid]
 * @param {boolean} [props.dot]
 * @param {React.ComponentType<any>} [props.icon]  lucide icon component shown before the text
 * @param {string} [props.className]
 * @param {string} [props.title]
 */
export const Badge = ({ children, variant = 'primary', status, solid = false, dot = false, icon: Icon, className = '', ...props }) => {
  let colour;
  if (!status && variant === 'neutral') colour = 'bg-surface-alt text-ink-soft';
  else if (!status && variant === 'outline') colour = 'bg-white text-ink-soft border border-line-strong';
  else {
    const a = ACCENT[status ? statusAccent(status) : (VARIANT_ACCENT[variant] || 'orange')];
    colour = solid ? `${a.bg} text-white` : `${a.soft} ${a.text}`;
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium text-xs leading-4 whitespace-nowrap ${colour} ${className}`} {...props}>
      {dot && <span className="h-[7px] w-[7px] rounded-full bg-current opacity-80" />}
      {Icon && <Icon size={13} strokeWidth={2.2} aria-hidden="true" />}
      {children}
    </span>
  );
};
