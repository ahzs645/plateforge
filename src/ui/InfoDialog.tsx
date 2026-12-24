import { useId, useRef, useState, type ReactNode } from 'react';
import './info-dialog.css';

export interface InfoDialogProps {
  /** Heading of the dialog, and what the button is called: "About this photograph". */
  title: string;
  children: ReactNode;
}

/** Sources, credits and caveats behind an "i": there when they are wanted, out of the way until then. */
export function InfoDialog({ title, children }: InfoDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null), heading = useId(), [open, setOpen] = useState(false);
  return <>
    <button type="button" className="info-button" aria-haspopup="dialog" aria-label={title} title={title}
      onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 9.2v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="10" cy="6.2" r="1.1" fill="currentColor" />
      </svg>
    </button>
    <dialog ref={dialog} className="info-dialog" aria-labelledby={heading} onClose={() => setOpen(false)}
      // Escape closes the dialog, not the page under it.
      onKeyDown={(event) => event.stopPropagation()}
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <div className="info-dialog__panel">
        <header><h2 id={heading}>{title}</h2>
          <button type="button" className="info-button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button></header>
        <div className="info-dialog__body">{open && children}</div>
      </div>
    </dialog>
  </>;
}
