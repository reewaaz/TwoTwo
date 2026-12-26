import { useEffect, type ReactNode } from 'react';
import { IconX } from './Icons';

interface DialogProps {
  open: boolean;
  title: string;
  eyebrow?: string;
  children?: ReactNode;
  onClose?: () => void;
  actions?: ReactNode;
}

export function Dialog({ open, title, eyebrow, children, onClose, actions }: DialogProps) {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        <div className="dialog__top">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2 className="dialog__title">{title}</h2>
          </div>
          {onClose && (
            <button type="button" className="icon-btn icon-btn--sm" onClick={onClose} aria-label="Close">
              <IconX size={18} />
            </button>
          )}
        </div>
        {children && <div className="dialog__body">{children}</div>}
        {actions && <div className="dialog__actions">{actions}</div>}
      </div>
    </div>
  );
}
