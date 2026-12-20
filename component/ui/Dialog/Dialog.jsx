'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '../Button/Button';

/**
 * The one overlay of the web app: modals, side sheets and confirmations. Pages use this
 * instead of their own `fixed inset-0` overlays.
 *
 *   <Dialog open={open} onOpenChange={setOpen} size="md">
 *     <DialogHeader>
 *       <DialogTitle>Edit fee head</DialogTitle>
 *       <DialogDescription>Optional line under the title.</DialogDescription>
 *     </DialogHeader>
 *     <DialogBody>…form…</DialogBody>
 *     <DialogFooter>
 *       <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
 *       <Button>Save</Button>
 *     </DialogFooter>
 *   </Dialog>
 *
 * variant   center (modal) · sheet (slides in from the right, full height)
 * size      sm 400 · md 560 · lg 720 · xl 960 · full (95vw/95vh)
 * Esc and the backdrop close it (unless `dismissible={false}`); focus moves in and back.
 */

const DialogContext = React.createContext({ onClose: () => {}, titleId: undefined, descId: undefined, showClose: true });

const WIDTH = { sm: 'sm:max-w-[400px]', md: 'sm:max-w-[560px]', lg: 'sm:max-w-[720px]', xl: 'sm:max-w-[960px]', full: 'sm:max-w-[95vw]' };
const SHEET_WIDTH = { sm: 'sm:max-w-sm', md: 'sm:max-w-xl', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl', full: 'sm:max-w-[95vw]' };

const FOCUSABLE = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';

/**
 * @param {Object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} [props.onOpenChange]
 * @param {'center' | 'sheet'} [props.variant]
 * @param {'sm' | 'md' | 'lg' | 'xl' | 'full'} [props.size]
 * @param {boolean} [props.dismissible]  Esc / backdrop close it (default true)
 * @param {boolean} [props.showClose]    × button in DialogHeader (default true)
 * @param {'light' | 'dark'} [props.tone]  dark = photo viewer style
 * @param {string} [props.className]     panel classes
 * @param {React.ReactNode} [props.children]
 */
const Dialog = ({ open, onOpenChange, variant = 'center', size = 'md', dismissible = true, showClose = true, tone = 'light', className = '', children }) => {
  const panelRef = React.useRef(null);
  const titleId = React.useId();
  const descId = React.useId();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);

  const onClose = React.useCallback(() => onOpenChange?.(false), [onOpenChange]);

  // Latest props for the key handler. Kept out of the effect below, which must run only on
  // open / close: re-running it would move focus away from the field being typed in.
  const latest = React.useRef({ onClose, dismissible });
  React.useEffect(() => {
    latest.current = { onClose, dismissible };
  });

  React.useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const t = setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector('[data-autofocus]') || panel.querySelector(FOCUSABLE);
      (first || panel).focus();
    }, 30);

    const onKey = (e) => {
      if (e.key === 'Escape' && latest.current.dismissible) {
        e.stopPropagation();
        latest.current.onClose();
      }
      // Keep Tab inside the dialog.
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
    };
  }, [open]);

  if (!mounted) return null;

  const sheet = variant === 'sheet';
  const panelBase =
    tone === 'dark' ? 'bg-ink text-white' : 'bg-white text-ink';

  return createPortal(
    <AnimatePresence>
      {open && (
        <DialogContext.Provider value={{ onClose, titleId, descId, showClose, tone }}>
          <div className={`fixed inset-0 z-[60] flex ${sheet ? 'justify-end' : 'items-end sm:items-center justify-center sm:p-6'}`}>
            <motion.div
              className={`absolute inset-0 ${tone === 'dark' ? 'bg-ink/95' : 'bg-ink/40'}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={dismissible ? onClose : undefined}
              aria-hidden="true"
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              className={
                sheet
                  ? `relative flex h-full w-full flex-col ${panelBase} shadow-[0_0_40px_rgba(0,0,0,0.15)] outline-none ${SHEET_WIDTH[size] || SHEET_WIDTH.md} ${className}`
                  : `relative flex w-full flex-col ${panelBase} outline-none rounded-t-2xl sm:rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.18)] max-h-[92dvh] ${size === 'full' ? 'sm:h-[95vh]' : ''} ${WIDTH[size] || WIDTH.md} ${className}`
              }
              initial={sheet ? { x: '100%' } : { opacity: 0, y: 16, scale: 0.98 }}
              animate={sheet ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
              exit={sheet ? { x: '100%' } : { opacity: 0, y: 16, scale: 0.98 }}
              transition={sheet ? { type: 'spring', stiffness: 380, damping: 38 } : { duration: 0.18 }}
            >
              {children}
            </motion.div>
          </div>
        </DialogContext.Provider>
      )}
    </AnimatePresence>,
    document.body
  );
};

/** Kept for older pages: a plain wrapper inside the dialog. Prefer DialogBody. */
const DialogContent = ({ children, className = '' }) => <div className={`relative flex min-h-0 flex-1 flex-col ${className}`}>{children}</div>;

/**
 * Title row. Shows the × button unless the Dialog has `showClose={false}`.
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {React.ReactNode} [props.icon]  optional IconTile or avatar before the title
 * @param {string} [props.className]
 */
const DialogHeader = ({ children, icon, className = '' }) => {
  const { onClose, showClose, tone } = React.useContext(DialogContext);
  return (
    <div className={`flex shrink-0 items-start gap-4 px-6 pt-6 pb-4 ${className}`}>
      {icon}
      <div className="min-w-0 flex-1 space-y-1">{children}</div>
      {showClose && (
        <button
          type="button"
          onClick={onClose}
          className={`-mr-2 -mt-1 h-10 w-10 shrink-0 rounded-full flex items-center justify-center transition-colors ${tone === 'dark' ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-surface-alt'}`}
          aria-label="Close"
        >
          <X size={20} />
        </button>
      )}
    </div>
  );
};

const DialogTitle = ({ children, className = '' }) => {
  const { titleId } = React.useContext(DialogContext);
  return (
    <h2 id={titleId} className={`text-xl font-bold leading-tight ${className}`}>
      {children}
    </h2>
  );
};

const DialogDescription = ({ children, className = '' }) => {
  const { descId } = React.useContext(DialogContext);
  return (
    <p id={descId} className={`text-[15px] text-muted-ink leading-relaxed ${className}`}>
      {children}
    </p>
  );
};

/** Scrollable middle of the dialog. */
const DialogBody = ({ children, className = '' }) => <div className={`min-h-0 flex-1 overflow-y-auto px-6 pb-6 ${className}`}>{children}</div>;

const DialogFooter = ({ children, className = '' }) => (
  <div className={`flex shrink-0 flex-col-reverse gap-3 border-t border-line px-6 py-4 sm:flex-row sm:justify-end ${className}`}>{children}</div>
);

/**
 * Yes/no confirmation (replaces window.confirm and custom delete popups).
 * @param {Object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {React.ReactNode} props.title
 * @param {React.ReactNode} [props.message]
 * @param {string} [props.confirmLabel]
 * @param {string} [props.cancelLabel]
 * @param {'danger' | 'primary'} [props.tone]
 * @param {boolean} [props.loading]
 * @param {() => void} props.onConfirm
 */
const ConfirmDialog = ({ open, onOpenChange, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', tone = 'danger', loading = false, onConfirm }) => (
  <Dialog open={open} onOpenChange={loading ? undefined : onOpenChange} size="sm" showClose={false} dismissible={!loading}>
    <DialogHeader>
      <DialogTitle>{title}</DialogTitle>
      {message && <DialogDescription>{message}</DialogDescription>}
    </DialogHeader>
    <div className="flex flex-col-reverse gap-3 px-6 pb-6 pt-2 sm:flex-row sm:justify-end">
      <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading} data-autofocus>
        {cancelLabel}
      </Button>
      <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
        {confirmLabel}
      </Button>
    </div>
  </Dialog>
);

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, ConfirmDialog };
