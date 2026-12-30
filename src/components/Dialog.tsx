import { useEffect, useRef, type ReactNode } from 'react';
/** Native modal dialog: the browser traps focus, handles Escape and returns focus on close. */
export function Dialog({ label, className, onClose, children }: { label: string; className: string; onClose(): void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; const back = document.activeElement as HTMLElement | null; if (!d.open) d.showModal(); return () => { d.close(); back?.focus?.({ preventScroll: true }); }; }, []);
  return <dialog ref={ref} className={className} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>{children}</dialog>;
}
