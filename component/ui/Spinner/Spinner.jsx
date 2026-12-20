import React from 'react';

const SIZE = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-2', lg: 'w-10 h-10 border-[3px]' };

/**
 * Loading spinner.
 * @param {Object} props
 * @param {'sm' | 'md' | 'lg'} [props.size]
 * @param {'brand' | 'ink' | 'white' | 'muted'} [props.tone]
 * @param {string} [props.label]  screen-reader text (default "Loading")
 * @param {string} [props.className]
 */
export const Spinner = ({ size = 'md', tone = 'brand', label = 'Loading', className = '' }) => {
  const colour = { brand: 'border-brand', ink: 'border-ink', white: 'border-white', muted: 'border-muted-ink' }[tone] || 'border-brand';
  return (
    <span role="status" aria-label={label} className={`inline-block rounded-full border-t-transparent animate-spin ${SIZE[size] || SIZE.md} ${colour} ${className}`} />
  );
};

/** Centered spinner with an optional message, for a whole section or page that is loading. */
export const LoadingState = ({ message, className = '' }) => (
  <div className={`flex flex-col items-center justify-center gap-3 py-16 ${className}`}>
    <Spinner size="lg" />
    {message && <p className="text-sm font-medium text-muted-ink">{message}</p>}
  </div>
);
