import React from 'react';
import { Loader2 } from 'lucide-react';
import '../ui.css';

/**
 * The one button of the web app (mirrors mobile shared/components/ui/Button.tsx).
 * Every clickable control that looks like a button uses this – or IconButton below
 * for icon-only buttons – instead of a hand-styled <button>.
 *
 * variant   primary – brand fill (main action) · soft – pale brand · white – on coloured panels
 *           outline – ink border · ghost – no fill · secondary – ink fill · danger – berry fill
 *           danger-ghost – no fill, turns berry on hover (delete icons) · glass – on dark overlays · link – text link
 * size      xs 32 · sm 40 · default 48 · lg 56 · icon-sm 32 · icon 40 · icon-lg 48 (square)
 * shape     rounded (default) · pill
 */

const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-deep',
  soft: 'bg-brand-soft text-brand-text hover:bg-brand-tint',
  white: 'bg-white text-brand-text hover:bg-brand-soft',
  outline: 'border border-ink bg-white text-ink hover:bg-surface-alt',
  ghost: 'bg-transparent text-ink hover:bg-surface-alt',
  muted: 'bg-transparent text-muted-ink hover:bg-surface-alt hover:text-ink',
  secondary: 'bg-ink text-white hover:bg-ink-soft',
  danger: 'bg-danger text-white hover:opacity-90',
  'danger-ghost': 'bg-transparent text-muted-ink hover:bg-berry-soft hover:text-berry',
  glass: 'bg-white/10 text-white hover:bg-white/20',
  link: 'bg-transparent text-ink underline-offset-4 hover:underline !h-auto !px-0',
};

const SIZES = {
  xs: 'h-8 px-3 text-[13px] gap-1.5',
  sm: 'h-10 px-3.5 text-sm gap-2',
  default: 'h-12 px-5 text-[15px] gap-2',
  lg: 'h-14 px-6 text-base gap-2',
  'icon-sm': 'h-8 w-8',
  icon: 'h-10 w-10',
  'icon-lg': 'h-12 w-12',
};

const RADIUS = {
  xs: 'rounded-md',
  sm: 'rounded-md',
  default: 'rounded-xl',
  lg: 'rounded-xl',
  'icon-sm': 'rounded-lg',
  icon: 'rounded-xl',
  'icon-lg': 'rounded-xl',
};

const SPINNER = { xs: 'size-3.5', sm: 'size-4', default: 'size-4', lg: 'size-5', 'icon-sm': 'size-3.5', icon: 'size-4', 'icon-lg': 'size-5' };

/** Class string for anything that must look like a Button but cannot be one (e.g. a Next <Link>). */
export const buttonClasses = ({ variant = 'primary', size = 'default', shape = 'rounded', fullWidth = false, className = '' } = {}) =>
  [
    'inline-flex shrink-0 items-center justify-center font-bold whitespace-nowrap transition-colors duration-150 active:scale-[0.98]',
    'disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.default,
    shape === 'pill' ? 'rounded-full' : RADIUS[size] || RADIUS.default,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

/**
 * @typedef {{ children?: React.ReactNode, variant?: ButtonVariant, size?: ButtonSize, shape?: 'rounded' | 'pill', leftIcon?: React.ReactNode, rightIcon?: React.ReactNode, loading?: boolean, fullWidth?: boolean, disabled?: boolean, type?: 'submit' | 'button' | 'reset', render?: React.ReactElement, className?: string } & Record<string, any>} ButtonProps
 * @typedef {{ label: string, icon?: React.ReactNode, variant?: ButtonVariant, size?: 'sm' | 'md' | 'lg', shape?: 'rounded' | 'pill', active?: boolean, badge?: React.ReactNode, loading?: boolean, disabled?: boolean, className?: string } & Record<string, any>} IconButtonProps
 */

/**
 * @typedef {'primary' | 'soft' | 'white' | 'outline' | 'ghost' | 'muted' | 'secondary' | 'danger' | 'danger-ghost' | 'glass' | 'link'} ButtonVariant
 * @typedef {'xs' | 'sm' | 'default' | 'lg' | 'icon-sm' | 'icon' | 'icon-lg'} ButtonSize
 */

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {ButtonVariant} [props.variant]
 * @param {ButtonSize} [props.size]
 * @param {'rounded' | 'pill'} [props.shape]
 * @param {React.ReactNode} [props.leftIcon]   icon before the label
 * @param {React.ReactNode} [props.rightIcon]  icon after the label
 * @param {boolean} [props.loading]   shows a spinner (replacing leftIcon) and blocks clicks
 * @param {boolean} [props.fullWidth]
 * @param {boolean} [props.disabled]
 * @param {'submit' | 'button' | 'reset'} [props.type]   HTML default (submit inside a form); pass "button" for non-submit buttons in forms
 * @param {React.ReactElement} [props.render]  render as another element (e.g. <a>) with button styling
 * @param {string} [props.className]
 * @param {(e: any) => void} [props.onClick]
 * @param {string} [props.title]
 * @param {string} [props['aria-label']]
 */
export const Button = /** @type {React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<any>>} */ (React.forwardRef(function Button(
  { children, variant = 'primary', size = 'default', shape = 'rounded', leftIcon, rightIcon, loading = false, fullWidth = false, disabled, type, render, className = '', ...props },
  ref
) {
  const classes = buttonClasses({ variant, size, shape, fullWidth, className });
  const content = (
    <>
      {loading ? <Loader2 className={`${SPINNER[size] || SPINNER.default} animate-spin`} aria-hidden="true" /> : leftIcon}
      {children}
      {rightIcon}
    </>
  );

  if (render) {
    return React.cloneElement(render, {
      ...props,
      className: `${classes} ${render.props.className || ''}`,
      ...(disabled || loading ? { 'aria-disabled': true } : {}),
      children: (
        <>
          {loading ? <Loader2 className={`${SPINNER[size] || SPINNER.default} animate-spin`} aria-hidden="true" /> : leftIcon}
          {children || render.props.children}
          {rightIcon}
        </>
      ),
    });
  }

  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {content}
    </button>
  );
}));

/**
 * Icon-only button. `label` is required: it becomes the accessible name and the tooltip.
 * @param {Object} props
 * @param {string} props.label
 * @param {React.ReactNode} props.icon
 * @param {ButtonVariant} [props.variant]  defaults to "muted"
 * @param {'sm' | 'md' | 'lg'} [props.size]  32 / 40 / 48
 * @param {'rounded' | 'pill'} [props.shape]  defaults to "pill" (round)
 * @param {boolean} [props.active]  pressed / selected look
 * @param {React.ReactNode} [props.badge]  small count bubble on the corner
 * @param {boolean} [props.loading]
 * @param {boolean} [props.disabled]
 * @param {'submit' | 'button' | 'reset'} [props.type]
 * @param {string} [props.className]
 * @param {(e: any) => void} [props.onClick]
 */
export const IconButton = /** @type {React.ForwardRefExoticComponent<IconButtonProps & React.RefAttributes<any>>} */ (React.forwardRef(function IconButton(
  { label, icon, variant = 'muted', size = 'md', shape = 'pill', active = false, badge, className = '', ...props },
  ref
) {
  const btnSize = { sm: 'icon-sm', md: 'icon', lg: 'icon-lg' }[size] || 'icon';
  return (
    <Button
      ref={ref}
      variant={variant}
      size={btnSize}
      shape={shape}
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      className={`relative ${active ? '!bg-surface-alt !text-ink' : ''} ${className}`}
      {...props}
    >
      {props.loading ? null : icon}
      {badge !== undefined && badge !== null && badge !== false && (
        <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] leading-none font-bold flex items-center justify-center border-2 border-white">
          {badge}
        </span>
      )}
    </Button>
  );
}));
