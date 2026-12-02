import { AnimatedNumber } from "@/motion/animated-number";
import { cn } from "@/ui/kit/lib/utils";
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

export function AppResults() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {APPS.map((a) => {
        const max = Math.max(...a.rules.map((r) => r.before));
        return (
          <article key={a.id} className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
            <header className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="m-0 text-base font-bold text-heading">{a.label}</h4>
              <p className="m-0 text-xs text-secondary">{a.stack}</p>
            </header>

            <p className="m-0 mt-3 flex items-baseline gap-2 text-heading">
              <span className="num-sm tabular text-tertiary line-through decoration-1">{a.before.toLocaleString()}</span>
              <span aria-hidden className="text-sm text-tertiary">
                →
              </span>
              <AnimatedNumber value={a.after} className="num-md" />
              <span className="text-sm font-semibold text-secondary">건</span>
            </p>
            <p className="m-0 mt-1 text-xs text-secondary">
              파일 {a.files}개 검사 · 고치는 데 {elapsed(a.zeroSeconds)}
            </p>

            <ul className="m-0 mt-4 list-none p-0">
              {a.rules.map((r) => (
                <li key={r.rule} className="grid grid-cols-[3.5rem_minmax(0,1fr)_3rem] items-center gap-2 py-1">
                  <code className="font-mono text-xs text-secondary" title={r.rule}>
                    {SHORT[r.rule]}
                  </code>
                  <div className="flex h-3 overflow-hidden rounded-full bg-sunken" role="img" aria-label={`${SHORT[r.rule]} 자동 ${r.auto}건, 직접 ${r.manual}건, 예외 ${r.exception}건`}>
                    {PARTS.map((p) => (
                      <span key={p.key} className={cn("h-full", p.bar)} style={{ width: `${(r[p.key] / max) * 100}%` }} />
                    ))}
                  </div>
                  <span className="text-right text-xs font-semibold text-heading tabular">{r.before.toLocaleString()}</span>
                </li>
              ))}
            </ul>

            <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-secondary">
              {PARTS.map((p) => (
                <li key={p.key} className="flex items-center gap-2">
                  <span aria-hidden className={cn("size-2 rounded-full", p.bar)} />
                  <span>
                    {p.label} <span className="font-semibold text-heading tabular">{a[p.key].toLocaleString()}</span>건
                  </span>
                </li>
              ))}
            </ul>

            <dl className="m-0 mt-3 grid gap-1 text-xs text-secondary">
              <div>
                <dt className="inline font-semibold text-heading">예외 </dt>
                <dd className="m-0 inline">{a.exceptions}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-heading">검사 밖 </dt>
                <dd className="m-0 inline">{a.excluded}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-heading">확인 </dt>
                <dd className="m-0 inline">
                  {a.build}. {a.tests}
                </dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}
