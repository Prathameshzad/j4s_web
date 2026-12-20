import React from 'react';
import { ACCENT } from '@/lib/theme';

/**
 * Small rounded label: tags on cards (class, audience, file count) and filter chips.
 * For a status (Approved, Pending…) use Badge instead.
 *
 * tone       neutral (grey) or an accent name (orange, sky, mint, berry, sun, grape)
 * selected   filter-chip "on" state – ink fill, like mobile Chip
 * onClick    makes it a button (filter chip); without it, it is a plain label
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {React.ComponentType<any>} [props.icon]  lucide icon component
 * @param {'neutral' | 'orange' | 'sky' | 'mint' | 'berry' | 'sun' | 'grape'} [props.tone]
 * @param {'sm' | 'md'} [props.size]  28 / 36 px
 * @param {boolean} [props.selected]
 * @param {(e: any) => void} [props.onClick]
 * @param {string} [props.className]
 * @param {string} [props.title]
 */
export const Chip = ({ children, icon: Icon, tone = 'neutral', size = 'sm', selected = false, onClick, className = '', ...props }) => {
  const colour = selected
    ? 'bg-ink text-white'
    : tone === 'neutral'
      ? `bg-surface-alt text-ink-soft ${onClick ? 'hover:bg-line' : ''}`
      : `${ACCENT[tone]?.soft || ''} ${ACCENT[tone]?.text || ''}`;
  const dims = size === 'md' ? 'h-9 px-3.5 text-sm gap-2' : 'h-7 px-2.5 text-xs gap-1.5';
  const classes = `inline-flex items-center whitespace-nowrap rounded-full font-medium transition-colors ${dims} ${colour} ${className}`;
  const content = (
    <>
      {Icon && <Icon size={size === 'md' ? 15 : 13} strokeWidth={2} aria-hidden="true" />}
      {children}
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={selected} className={`${classes} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`} {...props}>
        {content}
      </button>
    );
  }
  return (
    <span className={classes} {...props}>
      {content}
    </span>
  );
};
