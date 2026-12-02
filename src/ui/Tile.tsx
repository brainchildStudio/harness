import type { ReactNode } from "react";

/** 머리가 붙은 카드. 옅은 바깥 판에 아이콘과 제목 머리, 내용은 안쪽 흰 판(웰)에 담아요. 값은 참고 키트의 Card + Card header + Well 그대로예요 */
export function Tile({ icon, title, meta, action, children, className }: { icon?: ReactNode; title: ReactNode; meta?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`h-tile${className ? ` ${className}` : ""}`}>
      <header className="h-tile-head">
        {icon ? (
          <span className="h-tile-icon" aria-hidden>
            {icon}
          </span>
        ) : null}
        <h3 className="h-tile-title">{title}</h3>
        {meta ? <span className="h-tile-meta">{meta}</span> : null}
        {action ? <span className="h-tile-action">{action}</span> : null}
      </header>
      <div className="h-tile-well">{children}</div>
    </section>
  );
}
