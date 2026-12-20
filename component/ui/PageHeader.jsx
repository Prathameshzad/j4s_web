'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import { ACCENT, featureForPath } from '@/lib/theme';

/**
 * Page title block in the mobile ScreenHeader style. The icon tile takes the
 * feature's colour from the route (leave = grape, homework = sun, …) unless `accent` is given.
 */
export const PageHeader = ({ title, subtitle, icon: Icon, actions = [], accent }) => {
  const pathname = usePathname();
  const a = ACCENT[accent || featureForPath(pathname)] || ACCENT.orange;
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 pb-6">
      <div className="flex items-center gap-4 min-w-0">
        {Icon && (
          <div className={`h-12 w-12 shrink-0 rounded-[14px] flex items-center justify-center ${a.soft} ${a.main}`}>
            <Icon size={22} strokeWidth={2} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[28px] leading-tight font-bold text-ink tracking-[-0.3px]">{title}</h1>
          {subtitle && <p className="text-muted-ink text-[15px] mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        {actions.map((action, idx) => (
          <React.Fragment key={idx}>{action}</React.Fragment>
        ))}
      </div>
    </div>
  );
};
