'use client';
import React, { useState } from 'react';
import { ACCENT, accentFor } from '@/lib/theme';

export const Avatar = ({ children, className = '' }) => (
  <div className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full ${className}`}>
    {children}
  </div>
);

export const AvatarImage = ({ src, alt, className = '', ...props }) => {
  // Remember which src failed, so a new src gets a fresh try without an effect.
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || src === '#' || src === 'null' || src === 'undefined' || failedSrc === src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth === 0) setFailedSrc(src);
      }}
      className={`absolute inset-0 aspect-square h-full w-full object-cover ${className}`}
      {...props}
    />
  );
};

export const AvatarFallback = ({ children, className = '', ...props }) => {
  const hasBg = className.includes('bg-');
  const hasText = className.includes('text-');
  // mobile Avatar: soft accent picked from the name, initial in the accent colour
  const a = ACCENT[accentFor(typeof children === 'string' ? children : '')];
  const defaultBg = hasBg ? '' : a.soft;
  const defaultText = hasText ? '' : a.main;

  return (
    <div className={`flex h-full w-full items-center justify-center rounded-full font-bold uppercase text-xs ${defaultBg} ${defaultText} ${className}`} {...props}>
      {children}
    </div>
  );
};

const initialsOf = (name = '') =>
  String(name)
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

/**
 * One-line avatar: photo if there is one, otherwise initials on the name's accent colour
 * (mobile Avatar). Use this instead of building Avatar + AvatarImage + AvatarFallback by hand.
 * @param {Object} props
 * @param {string} [props.name]
 * @param {string} [props.src]
 * @param {number} [props.size]  px, default 40
 * @param {'circle' | 'tile'} [props.shape]
 * @param {string} [props.accent]  force an accent instead of the name's
 * @param {string} [props.className]
 */
export const UserAvatar = ({ name = '', src, size = 40, shape = 'circle', accent, className = '' }) => {
  const a = ACCENT[accent || accentFor(name)] || ACCENT.orange;
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed && src !== '#' && src !== 'null' && src !== 'undefined';
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden font-bold ${shape === 'tile' ? 'rounded-[30%]' : 'rounded-full'} ${a.soft} ${a.text} ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
};
