'use client';
import React, { useId, useLayoutEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import '../ui.css';

/**
 * Text fields of the web app (mirrors mobile Field: 52px, 12px radius, #DDDDDD border,
 * focus = ink border, no orange glow). Pages use these instead of a hand-styled <input>.
 *
 * size      sm 44 · default 52
 * variant   outline (white with border, forms) · filled (grey, no border – search bars, composers)
 * shape     rounded (default) · pill
 */

const BASE =
  'w-full text-ink placeholder:text-faint transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-muted-ink';

const VARIANT = {
  outline: 'bg-white border border-line-strong focus:border-ink focus:ring-[0.5px] focus:ring-ink',
  filled: 'bg-surface-alt border border-transparent focus:bg-white focus:border-ink',
};

const INVALID = '!border-berry focus:!ring-berry';

/**
 * @typedef {{ size?: 'sm' | 'default', variant?: 'outline' | 'filled', shape?: 'rounded' | 'pill', leftIcon?: React.ReactNode, rightSlot?: React.ReactNode, invalid?: boolean, className?: string, wrapperClassName?: string } & Record<string, any>} InputProps
 * @typedef {{ value: string, onValueChange: (value: string) => void, placeholder?: string, label?: string, size?: 'sm' | 'default', className?: string } & Record<string, any>} SearchInputProps
 * @typedef {{ variant?: 'outline' | 'filled', autoGrow?: boolean, maxHeight?: number, invalid?: boolean, className?: string } & Record<string, any>} TextareaProps
 */

const HEIGHT = { sm: 'h-11 text-[15px]', default: 'h-[52px] text-base' };

/**
 * @param {Object} props
 * @param {'sm' | 'default'} [props.size]
 * @param {'outline' | 'filled'} [props.variant]
 * @param {'rounded' | 'pill'} [props.shape]
 * @param {React.ReactNode} [props.leftIcon]   icon inside the field, on the left
 * @param {React.ReactNode} [props.rightSlot]  anything inside the field on the right (icon, button, unit)
 * @param {boolean} [props.invalid]  red border + aria-invalid
 * @param {string} [props.className]       classes for the <input>
 * @param {string} [props.wrapperClassName] classes for the wrapper (when an icon/slot is used)
 * @param {string} [props.type]
 * @param {any} [props.value]
 * @param {(e: any) => void} [props.onChange]
 * @param {string} [props.placeholder]
 * @param {string} [props.id]
 * @param {string} [props.name]
 * @param {boolean} [props.required]
 * @param {boolean} [props.disabled]
 */
export const Input = /** @type {React.ForwardRefExoticComponent<InputProps & React.RefAttributes<any>>} */ (React.forwardRef(function Input(
  { size = 'default', variant = 'outline', shape = 'rounded', leftIcon, rightSlot, invalid = false, className = '', wrapperClassName = '', ...props },
  ref
) {
  const classes = [
    BASE,
    VARIANT[variant] || VARIANT.outline,
    HEIGHT[size] || HEIGHT.default,
    shape === 'pill' ? 'rounded-full' : 'rounded-xl',
    leftIcon ? 'pl-11' : 'pl-4',
    rightSlot ? 'pr-11' : 'pr-4',
    invalid ? INVALID : '',
    className,
  ].join(' ');

  const input = <input ref={ref} className={classes} aria-invalid={invalid || undefined} {...props} />;
  if (!leftIcon && !rightSlot) return input;

  return (
    <div className={`relative w-full ${wrapperClassName}`}>
      {leftIcon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-ink [&>svg]:size-[17px]">{leftIcon}</span>}
      {input}
      {rightSlot && <span className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">{rightSlot}</span>}
    </div>
  );
}));

/**
 * Search box: filled pill with a search icon and a clear button.
 * @param {Object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onValueChange
 * @param {string} [props.placeholder]
 * @param {string} [props.label]  accessible name, defaults to the placeholder
 * @param {'sm' | 'default'} [props.size]  defaults to "sm"
 * @param {string} [props.className]  wrapper classes (width etc.)
 */
export const SearchInput = /** @type {React.ForwardRefExoticComponent<SearchInputProps & React.RefAttributes<any>>} */ (React.forwardRef(function SearchInput(
  { value, onValueChange, placeholder = 'Search', label, size = 'sm', className = '', ...props },
  ref
) {
  return (
    <Input
      ref={ref}
      type="search"
      variant="filled"
      shape="pill"
      size={size}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      placeholder={placeholder}
      aria-label={label || placeholder}
      leftIcon={<Search />}
      wrapperClassName={className}
      className="[&::-webkit-search-cancel-button]:hidden"
      rightSlot={
        value ? (
          <button
            type="button"
            onClick={() => onValueChange('')}
            className="h-8 w-8 rounded-full flex items-center justify-center text-muted-ink hover:bg-white hover:text-ink"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        ) : null
      }
      {...props}
    />
  );
}));

/**
 * Multi-line text. `autoGrow` makes it grow with its text up to `maxHeight` (px).
 * @param {Object} props
 * @param {'outline' | 'filled'} [props.variant]
 * @param {boolean} [props.autoGrow]
 * @param {number} [props.maxHeight]
 * @param {boolean} [props.invalid]
 * @param {string} [props.className]
 * @param {any} [props.value]
 * @param {(e: any) => void} [props.onChange]
 * @param {string} [props.placeholder]
 * @param {number} [props.rows]
 */
export const Textarea = /** @type {React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<any>>} */ (React.forwardRef(function Textarea(
  { variant = 'outline', autoGrow = false, maxHeight = 160, invalid = false, className = '', ...props },
  ref
) {
  const innerRef = useRef(null);
  const setRef = (node) => {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!autoGrow || !el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [autoGrow, maxHeight, props.value]);

  return (
    <textarea
      ref={setRef}
      aria-invalid={invalid || undefined}
      className={[
        BASE,
        VARIANT[variant] || VARIANT.outline,
        'rounded-xl px-4 py-3 text-base',
        autoGrow ? 'resize-none' : 'min-h-[110px]',
        invalid ? INVALID : '',
        className,
      ].join(' ')}
      {...props}
    />
  );
}));

/**
 * Label + control + hint/error, wired up for screen readers. The child control gets
 * `id`, `aria-describedby` and `invalid` automatically.
 * @param {Object} props
 * @param {React.ReactNode} props.label
 * @param {React.ReactNode} props.children  one control (Input, Textarea, Select…)
 * @param {React.ReactNode} [props.hint]
 * @param {React.ReactNode} [props.error]
 * @param {boolean} [props.required]  adds a "*" to the label
 * @param {string} [props.className]
 */
export const Field = ({ label, children, hint, error, required = false, className = '' }) => {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const child = React.isValidElement(children)
    ? React.cloneElement(children, {
        id: children.props.id || id,
        'aria-describedby': describedBy,
        ...(error ? { invalid: true } : {}),
      })
    : children;
  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={React.isValidElement(children) ? children.props.id || id : undefined} className="block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-berry"> *</span>}
      </label>
      {child}
      {error ? (
        <p id={`${id}-error`} className="text-[13px] text-berry">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] text-muted-ink">{hint}</p>
      ) : null}
    </div>
  );
};
