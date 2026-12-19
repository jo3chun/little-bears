import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  actions?: ReactNode;
}

/** Accessible modal built on the native <dialog> element (focus trapping and Esc for free). */
export function Dialog({ open, title, children, onClose, actions }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(92vw,30rem)] rounded-3xl border-0 bg-white p-0 text-charcoal shadow-lift backdrop:bg-charcoal/30"
    >
      {open ? (
        <div className="p-6">
          <h2 id="dialog-title" className="text-xl font-extrabold">
            {title}
          </h2>
          <div className="mt-3 text-base text-muted">{children}</div>
          {actions ? <div className="mt-6 flex flex-wrap justify-end gap-3">{actions}</div> : null}
        </div>
      ) : null}
    </dialog>
  );
}
