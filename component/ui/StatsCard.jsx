import React from 'react';
import { Badge } from './CustomUI';
import { ACCENT } from '@/lib/theme';

/**
 * Stat tile in the mobile style: white card, #DDDDDD border, soft accent IconTile (radius 30%),
 * muted label, big bold value. Pass `accent` (orange|sky|mint|berry|sun|grape).
 * `iconColor`/`iconBg` are still honoured for older call sites.
 */
const StatsCard = ({
  icon: Icon,
  title,
  value,
  status,
  statusVariant = 'primary',
  trend,
  accent,
  iconColor,
  iconBg
}) => {
  const a = ACCENT[accent] || null;
  return (
    <div className="bg-white p-4 rounded-2xl border border-line-strong flex flex-col justify-between h-full min-h-[140px]">
      <div className="flex justify-between items-start mb-4">
        <div
          className={`h-[42px] w-[42px] rounded-[13px] flex items-center justify-center ${a ? `${a.soft} ${a.main}` : iconBg || 'bg-brand-soft text-brand'}`}
        >
          {Icon && <Icon size={20} strokeWidth={2} style={!a && iconColor ? { color: iconColor } : undefined} />}
        </div>
        {status && <Badge variant={statusVariant}>{status}</Badge>}
      </div>

      <div>
        <p className="text-[13px] leading-[18px] text-muted-ink">{title}</p>
        <h2 className="text-[28px] leading-[34px] font-bold text-ink tracking-[-0.5px]">{value}</h2>
        {trend && <p className="mt-1 text-xs font-medium text-muted-ink flex items-center gap-1.5">{trend}</p>}
      </div>
    </div>
  );
};

export default StatsCard;
