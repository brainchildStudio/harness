import type { ReactNode } from "react";

export function Card({ title, action, outline, soft, children, className }: { title?: ReactNode; action?: ReactNode; outline?: boolean; soft?: boolean; children: ReactNode; className?: string }) {
  return (
    <section className={`h-card${className ? ` ${className}` : ""}`} data-outline={outline ? "true" : undefined} data-soft={soft ? "true" : undefined}>
      {title || action ? (
        <header className="h-card-head">
          {title ? <h3 className="h-card-title">{title}</h3> : <span />}
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}
