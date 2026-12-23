import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Mobile bottom-sheet / desktop centered dialog with clean keyboard & backdrop handling.
 */
export function ModalSheet({ open, onClose, title, subtitle, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const maxW = size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-asphalt/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border-2 border-asphalt bg-paper shadow-[0_6px_0_#1F2328] sm:rounded-2xl ${maxW}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle visual hint on mobile */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-12 rounded-full bg-paper-line" />
        </div>

        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b-2 border-asphalt bg-paper px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold leading-tight text-asphalt">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-asphalt bg-white text-asphalt hover:bg-signal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}
