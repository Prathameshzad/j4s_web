import React from 'react';
import { ACCENT } from '@/lib/theme';

const SIZE = {
  sm: { box: 'h-9 w-9', icon: 17 },
  md: { box: 'h-11 w-11', icon: 20 },
  lg: { box: 'h-12 w-12', icon: 22 },
  xl: { box: 'h-14 w-14', icon: 26 },
};

/**
 * Feature icon on a soft accent square (mobile IconTile: radius 30%, soft background).
 * Use the feature's colour from lib/theme FEATURE (notice = orange, chat = sky…).
 *
 * @param {Object} props
 * @param {React.ComponentType<any>} props.icon  lucide icon component
 * @param {'orange' | 'sky' | 'mint' | 'berry' | 'sun' | 'grape' | 'neutral'} [props.accent]
 * @param {'sm' | 'md' | 'lg' | 'xl'} [props.size]
 * @param {'tile' | 'circle'} [props.shape]
 * @param {string} [props.className]
 */
export const IconTile = ({ icon: Icon, accent = 'orange', size = 'md', shape = 'tile', className = '' }) => {
  const a = accent === 'neutral' ? { soft: 'bg-surface-alt', main: 'text-ink-soft' } : ACCENT[accent] || ACCENT.orange;
  const s = SIZE[size] || SIZE.md;
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${shape === 'circle' ? 'rounded-full' : 'rounded-[30%]'} ${s.box} ${a.soft} ${a.main} ${className}`} aria-hidden="true">
      <Icon size={s.icon} strokeWidth={2} />
    </span>
  );
};
