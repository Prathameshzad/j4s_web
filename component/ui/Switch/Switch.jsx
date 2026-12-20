'use client';
import React, { useId } from 'react';
import { Check } from 'lucide-react';

/**
 * On/off toggle (mobile Switch): ink when on. Use for settings-style yes/no.
 * @param {Object} props
 * @param {boolean} props.checked
 * @param {(checked: boolean) => void} props.onCheckedChange
 * @param {React.ReactNode} [props.label]        text next to the switch (also its accessible name)
 * @param {React.ReactNode} [props.description]  muted line under the label
 * @param {boolean} [props.disabled]
 * @param {string} [props.id]
 * @param {string} [props.name]
 * @param {string} [props.className]
 * @param {string} [props['aria-label']]  name when there is no visible label
 */
export const Switch = ({ checked, onCheckedChange, label, description, disabled = false, id, name, className = '', ...props }) => {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <label htmlFor={inputId} className={`inline-flex items-start gap-3 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}>
      <button
        type="button"
        role="switch"
        id={inputId}
        name={name}
        aria-checked={!!checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        {...props}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${checked ? 'bg-ink' : 'bg-line-strong'}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${checked ? 'translate-x-5' : ''}`} />
      </button>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-sm font-medium text-ink">{label}</span>}
          {description && <span className="block text-[13px] text-muted-ink">{description}</span>}
        </span>
      )}
    </label>
  );
};

/**
 * Checkbox: ink box with a white tick (mobile style). Use for multi-select lists and consent.
 * @param {Object} props
 * @param {boolean} props.checked
 * @param {(checked: boolean) => void} props.onCheckedChange
 * @param {React.ReactNode} [props.label]
 * @param {React.ReactNode} [props.description]
 * @param {boolean} [props.disabled]
 * @param {string} [props.id]
 * @param {string} [props.name]
 * @param {string} [props.className]
 * @param {string} [props['aria-label']]  name when there is no visible label
 */
export const Checkbox = ({ checked, onCheckedChange, label, description, disabled = false, id, name, className = '', ...props }) => {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <label htmlFor={inputId} className={`inline-flex items-start gap-3 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}>
      <span className="relative mt-0.5 h-5 w-5 shrink-0">
        <input
          type="checkbox"
          id={inputId}
          name={name}
          checked={!!checked}
          disabled={disabled}
          onChange={(e) => onCheckedChange(e.target.checked)}
          {...props}
          className="peer absolute inset-0 h-5 w-5 cursor-[inherit] appearance-none rounded-md border-[1.5px] border-line-strong bg-white transition-colors checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
        <Check size={14} strokeWidth={3} className="pointer-events-none absolute left-[3px] top-[3px] text-white opacity-0 peer-checked:opacity-100" aria-hidden="true" />
      </span>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-sm font-medium text-ink">{label}</span>}
          {description && <span className="block text-[13px] text-muted-ink">{description}</span>}
        </span>
      )}
    </label>
  );
};

/**
 * Pick one of a few options (radio buttons with the mobile look: ink dot when chosen).
 * @param {Object} props
 * @param {any} props.value
 * @param {(value: any) => void} props.onValueChange
 * @param {{ value: any, label: React.ReactNode, description?: React.ReactNode, disabled?: boolean }[]} props.options
 * @param {string} [props.name]
 * @param {'row' | 'column'} [props.direction]
 * @param {string} [props['aria-label']]  name of the whole group
 * @param {string} [props.className]
 */
export const RadioGroup = ({ value, onValueChange, options, name, direction = 'row', className = '', ...props }) => {
  const autoName = useId();
  const groupName = name || autoName;
  return (
    <div role="radiogroup" className={`flex ${direction === 'row' ? 'flex-wrap gap-x-6 gap-y-3' : 'flex-col gap-3'} ${className}`} {...props}>
      {options.map((o) => {
        const id = `${groupName}-${String(o.value)}`;
        const checked = value === o.value;
        return (
          <label key={String(o.value)} htmlFor={id} className={`inline-flex items-start gap-3 ${o.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
            <span className="relative mt-0.5 h-5 w-5 shrink-0">
              <input
                type="radio"
                id={id}
                name={groupName}
                checked={checked}
                disabled={o.disabled}
                onChange={() => onValueChange(o.value)}
                className="peer absolute inset-0 h-5 w-5 cursor-[inherit] appearance-none rounded-full border-[1.5px] border-line-strong bg-white transition-colors checked:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              />
              <span className="pointer-events-none absolute left-[5px] top-[5px] h-2.5 w-2.5 rounded-full bg-ink opacity-0 peer-checked:opacity-100" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{o.label}</span>
              {o.description && <span className="block text-[13px] text-muted-ink">{o.description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
};
