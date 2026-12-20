import React from 'react';
import '../ui.css';

/**
 * Mirrors mobile Card: white surface, 16px radius, 1px #DDDDDD border, no shadow.
 * Clips its content, except while a Select inside it is open, so the list isn't cut off.
 * `tone` gives the pastel accent surface (mobile tone="mint" etc.).
 */
const TONE = {
  orange: 'bg-brand-soft border-brand-tint', sky: 'bg-sky-soft border-sky-tint', mint: 'bg-mint-soft border-mint-tint',
  berry: 'bg-berry-soft border-berry-tint', sun: 'bg-sun-soft border-sun-tint', grape: 'bg-grape-soft border-grape-tint',
};
export const Card = ({ children, className = '', tone, ...props }) => {
  const hasBg = className.includes('bg-');
  const surface = tone && TONE[tone] ? TONE[tone] : `${!hasBg ? 'bg-white' : ''} border-line-strong`;
  return (
    <div className={`${surface} rounded-2xl border overflow-hidden has-[[aria-haspopup=listbox][aria-expanded=true]]:overflow-visible relative group ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`p-5 pb-3 ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-lg font-bold text-ink leading-6 ${className}`}>{children}</h3>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={`p-5 ${className}`}>{children}</div>
);

export const CardDescription = ({ children, className = '' }) => (
  <p className={`text-[13px] leading-[18px] text-muted-ink mt-0.5 ${className}`}>{children}</p>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`p-5 pt-3 border-t border-line ${className}`}>{children}</div>
);
