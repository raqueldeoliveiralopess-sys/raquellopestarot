import { useEffect, useId, useRef, type ReactNode } from 'react';

export function Chips<T extends string | number>({ label, options, value, onChange, allowClear = true }: {
  label: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T | undefined) => void;
  allowClear?: boolean;
}) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id}>
      <span className="field-label" id={id}>{label}</span>
      <div className="chips">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button key={String(o.value)} type="button" className="chip" aria-pressed={on}
              onClick={() => onChange(on && allowClear ? undefined : o.value)}>
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MultiChips({ label, options, values, onChange }: {
  label: string;
  options: { value: string; label: string }[];
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id}>
      <span className="field-label" id={id}>{label}</span>
      <div className="chips">
        {options.map((o) => {
          const on = values.includes(o.value);
          return (
            <button key={o.value} type="button" className="chip" aria-pressed={on}
              onClick={() => onChange(on ? values.filter((v) => v !== o.value) : [...values, o.value])}>
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TextField({ label, value, onChange, multiline, hint, placeholder, maxLength = 2000, type = 'text' }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
  type?: string;
}) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      {multiline
        ? <textarea id={id} value={value} maxLength={maxLength} rows={3} placeholder={placeholder} aria-describedby={hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} type={type} value={value} maxLength={maxLength} placeholder={placeholder} aria-describedby={hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value)} />}
      {hint && <span className="hint" id={`${id}-h`}>{hint}</span>}
    </div>
  );
}

export function Card({ children, tone, label }: { children: ReactNode; tone?: 'rosa' | 'ameixa' | 'aviso'; label?: string }) {
  return <section className={`card${tone ? ` card-${tone}` : ''}`} aria-label={label}>{children}</section>;
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {children && <div className="muted">{children}</div>}
    </div>
  );
}

export function Confirm({ open, title, body, confirmLabel, onConfirm, onCancel }: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="confirm-title" onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <h2 id="confirm-title">{title}</h2>
      <p>{body}</p>
      <div className="row end">
        <button type="button" className="btn" onClick={onCancel}>Cancelar</button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="page-title">
      <h1>{children}</h1>
      {sub && <p className="muted">{sub}</p>}
    </header>
  );
}
