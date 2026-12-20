import React from 'react';

/**
 * Grey placeholder shown while content loads.
 * @param {Object} props
 * @param {string} [props.className]  size/shape, e.g. "h-4 w-32" or "h-10 w-10 rounded-full"
 */
export const Skeleton = ({ className = '' }) => <span className={`block rounded-md bg-surface-alt animate-pulse ${className}`} aria-hidden="true" />;

/**
 * A card-shaped placeholder: avatar, two lines and a paragraph. Repeat it for lists.
 * @param {Object} props
 * @param {number} [props.lines]  paragraph lines (default 2)
 * @param {boolean} [props.avatar]
 * @param {string} [props.className]
 */
export const SkeletonCard = ({ lines = 2, avatar = true, className = '' }) => (
  <div className={`rounded-2xl border border-line-strong bg-white p-5 ${className}`} aria-hidden="true">
    {avatar && (
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    )}
    <Skeleton className={`${avatar ? 'mt-5' : ''} h-4 w-3/4`} />
    {Array.from({ length: lines }, (_, i) => (
      <Skeleton key={i} className={`mt-2.5 h-3 ${i === lines - 1 ? 'w-5/6' : 'w-full'}`} />
    ))}
  </div>
);
