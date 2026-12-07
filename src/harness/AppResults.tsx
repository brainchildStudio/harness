import { AnimatedNumber } from "@/motion/animated-number";
import { cn } from "@/ui/cn";
import { APPS } from "./apps.generated";
import { SHORT } from "./Scoreboard";

const PARTS = [
  { key: "auto", label: "자동 수정", bar: "bg-accent" },
  { key: "manual", label: "직접 고침", bar: "bg-status-warning" },
  { key: "exception", label: "예외", bar: "bg-line-strong" },
] as const;

function elapsed(sec: number) {
  const m = Math.floor(sec / 60);
  return m ? `${m}분 ${sec % 60}초` : `${sec}초`;
}
const share = (n: number, of: number) => {
  const p = (n / of) * 100;
  return p > 0 && p < 1 ? "1% 미만" : `${Math.round(p)}%`;
};

export function AppResults() {
  return (
    <div>
      {APPS.map((a) => {
        const max = Math.max(...a.rules.map((r) => r.before));
        return (
          <article key={a.id} className="grid gap-x-12 gap-y-6 border-t border-line-strong py-8 first:pt-6 last:pb-0 @4xl:grid-cols-[220px_minmax(0,1fr)]">
            {/* 앱 이름과 결과 한 줄 */}
            <header className="min-w-0">
              <p className="sc-eyebrow">{a.stack}</p>
              <h3 className="m-0 mt-2 text-[22px] leading-tight font-bold text-heading">{a.label}</h3>
              <p className="m-0 mt-4 flex items-baseline gap-2">
                <span className="num-sm text-tertiary tabular">{a.before.toLocaleString("ko-KR")}</span>
                <span aria-hidden className="text-base text-tertiary">
                  →
                </span>
                <AnimatedNumber value={a.after} className={cn("num-lg", a.after === 0 ? "text-status-positive" : "text-status-negative")} />
                <span className="text-base font-semibold text-heading">건</span>
              </p>
              <p className="m-0 mt-2 text-xs text-secondary tabular">
                파일 {a.files}개 검사 · 고치는 데 {elapsed(a.zeroSeconds)}
              </p>
            </header>

            <div className="min-w-0">
              {/* 처음 위반이 어떻게 처리됐는지 한 줄 막대 */}
              <div className="flex h-4 gap-px overflow-hidden rounded-[var(--radius-1)]" role="img" aria-label={`처음 위반 ${a.before}건: ${PARTS.map((p) => `${p.label} ${a[p.key]}건`).join(", ")}`}>
                {PARTS.map((p) => (
                  <span key={p.key} className={cn("h-full min-w-1", p.bar)} style={{ flexGrow: a[p.key], flexBasis: 0 }} />
                ))}
              </div>
              <ul aria-label="위반 처리 결과" className="m-0 mt-4 grid list-none grid-cols-3 gap-4 p-0">
                {PARTS.map((p) => (
                  <li key={p.key} className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-secondary">
                      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", p.bar)} />
                      {p.label}
                    </div>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-1 text-heading">
                      <AnimatedNumber value={a[p.key]} className="num-sm" />
                      <span className="text-xs text-secondary">건</span>
                      <span className="ml-1 text-xs text-tertiary tabular">{share(a[p.key], a.before)}</span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* 규칙별로 쪼갠 결과 */}
              <ul className="m-0 mt-8 grid list-none gap-x-12 p-0 @3xl:grid-cols-2">
                {a.rules.map((r) => (
                  <li key={r.rule} className="grid grid-cols-[3.5rem_minmax(0,1fr)_3rem] items-center gap-2 border-t border-line py-2">
                    <span className="text-xs font-semibold text-heading" title={r.rule}>
                      {SHORT[r.rule] ?? r.rule}
                    </span>
                    <div className="flex h-2 overflow-hidden rounded-full" role="img" aria-label={`${SHORT[r.rule] ?? r.rule} 자동 ${r.auto}건, 직접 ${r.manual}건, 예외 ${r.exception}건`}>
                      {PARTS.map((p) => (
                        <span key={p.key} className={cn("h-full", p.bar)} style={{ width: `${(r[p.key] / max) * 100}%` }} />
                      ))}
                    </div>
                    <span className="text-right text-xs font-semibold text-heading tabular" title="처음 위반 수">
                      {r.before.toLocaleString("ko-KR")}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="m-0 mt-6 grid gap-x-8 gap-y-4 @3xl:grid-cols-3">
                {[
                  ["예외", a.exceptions],
                  ["검사 밖", a.excluded],
                  ["확인", `${a.build}. ${a.tests}`],
                ].map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="sc-eyebrow">{k}</dt>
                    <dd className="m-0 mt-2 text-xs text-secondary">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}
