'use client';
import React, { createContext, useContext, useState, useEffect, useRef, useId, useCallback } from 'react';
import { ChevronDown, Check, Loader2 } from 'lucide-react';
import '../ui.css';

/**
 * The one dropdown picker of the web app – use it instead of a native <select>.
 *
 * Short form (most pages):
 *   <Select value={v} onValueChange={setV} placeholder="Pick a class"
 *           options={[{ value: 'a', label: 'Class 7 A' }, …]} />
 *
 * Compound form (custom item content):
 *   <Select value={v} onValueChange={setV}>
 *     <SelectTrigger><SelectValue placeholder="…" /></SelectTrigger>
 *     <SelectContent><SelectItem value="a">Class 7 A</SelectItem></SelectContent>
 *   </Select>
 *
 * Keyboard: Enter/Space/↓ opens, ↑/↓ move, Enter picks, Esc closes.
 */

const SelectContext = createContext(null);

const TRIGGER_SIZE = { sm: 'h-11 text-[15px]', default: 'h-[52px] text-base' };

/**
 * @typedef {{ value: any, label: React.ReactNode, disabled?: boolean }} SelectOption
 */

/**
 * @param {Object} props
 * @param {any} [props.value]
 * @param {(value: any) => void} [props.onValueChange]
 * @param {SelectOption[]} [props.options]  short form: renders trigger + items for you
 * @param {string} [props.placeholder]
 * @param {'sm' | 'default'} [props.size]
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.loading]  spinner in the trigger and not openable (e.g. options still loading)
 * @param {boolean} [props.invalid]
 * @param {string} [props.id]   id of the trigger (for <label htmlFor>)
 * @param {string} [props['aria-label']]
 * @param {string} [props['aria-describedby']]
 * @param {string} [props.className]         wrapper classes
 * @param {string} [props.triggerClassName]  short form: trigger classes
 * @param {React.ReactNode} [props.children]
 */
export const Select = ({
  children,
  value,
  onValueChange,
  options,
  placeholder,
  size = 'default',
  disabled = false,
  loading = false,
  invalid = false,
  id,
  className = '',
  triggerClassName = '',
  ...aria
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState('');
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [isOpen]);

  const close = useCallback((refocus = true) => {
    setIsOpen(false);
    if (refocus) triggerRef.current?.focus();
  }, []);

  const ctx = {
    value,
    onValueChange: (v) => onValueChange?.(v),
    isOpen,
    setIsOpen,
    close,
    selectedLabel,
    setSelectedLabel,
    size,
    disabled: disabled || loading,
    loading,
    invalid,
    id,
    aria,
    listId,
    triggerRef,
  };

  return (
    <SelectContext.Provider value={ctx}>
      <div ref={containerRef} className={`relative w-full ${className}`}>
        {options ? (
          <>
            <SelectTrigger className={triggerClassName}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={String(o.value)} value={o.value} disabled={o.disabled}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </>
        ) : (
          children
        )}
      </div>
    </SelectContext.Provider>
  );
};

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {string} [props.className]
 */
export const SelectTrigger = ({ children, className = '' }) => {
  const { setIsOpen, isOpen, size, disabled, loading, invalid, id, aria, listId, triggerRef } = useContext(SelectContext);

  const onKeyDown = (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key) && !isOpen) {
      e.preventDefault();
      setIsOpen(true);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <button
      ref={triggerRef}
      type="button"
      id={id}
      disabled={disabled}
      onClick={() => setIsOpen(!isOpen)}
      onKeyDown={onKeyDown}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={listId}
      aria-invalid={invalid || undefined}
      aria-busy={loading || undefined}
      {...aria}
      className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 text-left text-ink transition-colors duration-150 focus:outline-none focus-visible:border-ink focus-visible:ring-[0.5px] focus-visible:ring-ink disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-muted-ink ${
        invalid ? 'border-berry' : isOpen ? 'border-ink ring-[0.5px] ring-ink' : 'border-line-strong'
      } ${TRIGGER_SIZE[size] || TRIGGER_SIZE.default} ${className}`}
    >
      {children}
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-ink" aria-hidden="true" />
      ) : (
      <ChevronDown className={`h-4 w-4 shrink-0 text-muted-ink transition-transform duration-200 ${isOpen ? 'rotate-180 text-ink' : ''}`} aria-hidden="true" />
      )}
    </button>
  );
};

/**
 * @param {Object} props
 * @param {string} [props.placeholder]
 */
export const SelectValue = ({ placeholder }) => {
  const { selectedLabel, value } = useContext(SelectContext);
  const has = value !== undefined && value !== null && value !== '';
  return <span className="min-w-0 flex-1 truncate">{has && selectedLabel ? selectedLabel : <span className="text-faint">{placeholder}</span>}</span>;
};

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {string} [props.className]
 */
export const SelectContent = ({ children, className = '' }) => {
  const { isOpen, close, listId } = useContext(SelectContext);
  const listRef = useRef(null);

  // Focus the selected (or first) option when the list opens.
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const opts = [...listRef.current.querySelectorAll('[role="option"]:not([aria-disabled="true"])')];
    (opts.find((o) => o.getAttribute('aria-selected') === 'true') || opts[0])?.focus();
  }, [isOpen]);

  const onKeyDown = (e) => {
    const opts = [...listRef.current.querySelectorAll('[role="option"]:not([aria-disabled="true"])')];
    const i = opts.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      opts[Math.min(i + 1, opts.length - 1)]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      opts[Math.max(i - 1, 0)]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      opts[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      opts[opts.length - 1]?.focus();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      close(e.key === 'Escape');
    }
  };

  return (
    <div
      ref={listRef}
      id={listId}
      role="listbox"
      onKeyDown={onKeyDown}
      className={`absolute z-50 mt-2 max-h-72 w-full overflow-auto rounded-xl border border-line-strong bg-white p-1.5 text-ink shadow-[0_8px_28px_rgba(0,0,0,0.12)] transition-[opacity,transform] duration-150 ${
        isOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1 pointer-events-none'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {any} [props.value]
 * @param {boolean} [props.disabled]
 * @param {string} [props.className]
 */
export const SelectItem = ({ children, value: itemValue, disabled = false, className = '' }) => {
  const { onValueChange, value, close, setSelectedLabel } = useContext(SelectContext);
  const isSelected = value === itemValue;

  useEffect(() => {
    if (isSelected) setSelectedLabel(children);
  }, [isSelected, children, setSelectedLabel]);

  const pick = () => {
    if (disabled) return;
    onValueChange(itemValue);
    close(true);
  };

  return (
    <div
      role="option"
      tabIndex={-1}
      aria-selected={isSelected}
      aria-disabled={disabled || undefined}
      onClick={pick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      }}
      className={`relative flex w-full cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-sm outline-none transition-colors duration-100 hover:bg-surface-alt focus:bg-surface-alt ${
        isSelected ? 'font-bold text-ink' : 'font-medium text-ink-soft'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
    >
      <span className="flex-1">{children}</span>
      {isSelected && <Check className="ml-2 h-4 w-4 text-ink" aria-hidden="true" />}
    </div>
  );
};
