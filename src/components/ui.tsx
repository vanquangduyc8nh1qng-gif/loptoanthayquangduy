import { useEffect, type ReactNode } from 'react';

export function Card({ href, icon, title, text, tag }: { href?: string; icon: string; title: string; text?: string; tag?: string }) {
  const body = (
    <>
      <span className="icon" aria-hidden="true">{icon}</span>
      <span className="body">
        <strong>{title}</strong>
        {text && <span>{text}</span>}
        {tag && <em>{tag}</em>}
      </span>
    </>
  );
  return href ? <a className="card" href={href}>{body}</a> : <div className="card off" aria-disabled="true">{body}</div>;
}

export function Screen({ title, back, children }: { title: string; back?: string; children: ReactNode }) {
  return (
    <section className="screen">
      {back && <a className="back" href={back}>← Quay lại</a>}
      <h1 tabIndex={-1}>{title}</h1>
      {children}
    </section>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay">
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
