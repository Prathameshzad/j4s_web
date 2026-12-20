import React from 'react';

const TYPE_MAP = {
  UNIT_TEST:   { label: 'Unit test',   color: 'bg-sky-soft text-sky' },
  MID_TERM:    { label: 'Mid term',    color: 'bg-grape-soft text-grape' },
  QUARTERLY:   { label: 'Quarterly',   color: 'bg-sky-soft text-sky' },
  HALF_YEARLY: { label: 'Half yearly', color: 'bg-mint-soft text-mint' },
  FINAL:       { label: 'Final',       color: 'bg-berry-soft text-berry' },
  PRE_BOARD:   { label: 'Pre board',   color: 'bg-sun-soft text-sun' },
  CUSTOM:      { label: 'Custom',      color: 'bg-surface-alt text-ink-soft' },
};

export default function ExamTypeTag({ type, className = '' }) {
  const config = TYPE_MAP[type] || { label: type, color: 'bg-surface-alt text-ink-soft' };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${config.color} ${className}`}>
      {config.label}
    </span>
  );
}
