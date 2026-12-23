import React from 'react';
import { AlertCircle, Info } from 'lucide-react';

const TONE = {
    error: { box: 'bg-berry-soft border-berry-tint text-berry-text', Icon: AlertCircle },
    info: { box: 'bg-sky-soft border-sky-tint text-sky-text', Icon: Info },
};

/** Calm inline message for the fees pages (server errors, notes). */
export function InlineAlert({ children, tone = 'error', action, className = '' }) {
    const t = TONE[tone] || TONE.error;
    const { Icon } = t;
    return (
        <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${t.box} ${className}`}>
            <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">{children}</div>
            {action}
        </div>
    );
}

export default InlineAlert;
