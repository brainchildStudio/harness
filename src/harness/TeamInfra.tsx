import { useState } from "react";
import { Segment } from "@/ui";
import { cn } from "@/ui/kit/lib/utils";
import { INFRA } from "./infra.generated";

const L = INFRA.comment.lint;

// ---------- 층 도식 ----------

const LAYERS = [
  { id: 1, lane: "공통 원천", title: "규칙 원천", file: "rules.ts", note: `규칙 ${INFRA.stats.rules}개를 한 곳에 적어요. 이유, 좋은 예, 나쁜 예가 함께 있어요` },
  { id: 2, lane: "공통 원천", title: "llms.txt · MCP", file: "tools/ds-mcp", note: `에이전트가 도구 ${INFRA.stats.tools}개로 규칙, 토큰, 컴포넌트를 묻고 코드를 검사해요` },
  { id: 3, lane: "개인 편집", title: "스킬 · 훅", file: ".claude/", note: "내 편집기에서 저장하는 순간 검사하고 위반을 돌려보내요" },
  { id: 4, lane: "팀", title: "PR 검사 · 시각 회귀", file: "design-check.yml", note: `PR 마다 규칙별 점수를 댓글로 남기고 화면 ${INFRA.comment.visualShots}장을 기준과 견줘요` },
  { id: 5, lane: "팀", title: "점수 추이", file: "pnpm design-check", note: "커밋마다 점수가 쌓여서 디자인이 좋아지는지 나빠지는지 보여요" },
] as const;

const LANE_BAND: Record<string, { col: string; tone: string }> = {
  "공통 원천": { col: "1 / 4", tone: "bg-raised text-secondary ring-line" },
  "개인 편집": { col: "5 / 6", tone: "bg-accent-soft text-accent-text ring-accent" },
  팀: { col: "7 / 10", tone: "bg-raised text-heading ring-line-strong" },
};
const LANE_NOTE: Record<string, string> = { "공통 원천": "한 곳에서 내보내요", "개인 편집": "나 혼자", 팀: "챕터 전체가 함께" };

function Arrow({ vertical }: { vertical?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("size-6 shrink-0 text-tertiary", vertical ? "rotate-90 md:hidden" : "hidden md:block")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h15" />
      <path d="M14 7l5 5-5 5" />
    </svg>
  );
}

function LayerDiagram() {
  return (
    <div>
      <div aria-hidden className="mb-3 hidden gap-0 md:grid md:[grid-template-columns:minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)]">
        {(["공통 원천", "개인 편집", "팀"] as const).map((lane) => (
          <div key={lane} style={{ gridColumn: LANE_BAND[lane].col }} className={cn("mx-1 rounded-full px-3 py-1 text-center text-xs font-semibold ring-1 ring-inset", LANE_BAND[lane].tone)}>
            {lane} · {LANE_NOTE[lane]}
          </div>
        ))}
      </div>
      <ol className="m-0 flex list-none flex-col items-stretch p-0 md:grid md:[grid-template-columns:minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)] md:items-stretch">
        {LAYERS.map((n, k) => (
          <li key={n.id} className="contents">
            <div className="min-w-0 rounded-[var(--card-radius)] bg-raised p-3 ring-1 ring-line">
              <div className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-on tabular">{n.id}</span>
                <h4 className="m-0 min-w-0 text-sm font-bold text-heading">{n.title}</h4>
              </div>
              <p className="m-0 mt-2 text-xs font-semibold text-accent-text md:hidden">{n.lane}</p>
              <p className="m-0 mt-2 break-words font-mono text-xs text-accent-text">{n.file}</p>
              <p className="m-0 mt-2 text-sm text-secondary">{n.note}</p>
            </div>
            {k < LAYERS.length - 1 ? (
              <div className="grid place-items-center py-2 md:py-0">
                <Arrow />
                <Arrow vertical />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="m-0 mt-3 text-xs text-secondary">1 번만 고치면 2 번부터 5 번이 같은 규칙을 읽어요. 편집기에서 놓친 위반은 4 번 PR 에서 한 번 더 잡혀요.</p>
    </div>
  );
}

// ---------- MCP ----------

const SAMPLE_NAMES = INFRA.samples.map((s) => s.tool);
type SampleName = (typeof SAMPLE_NAMES)[number];

function McpTools() {
  const [pick, setPick] = useState<SampleName>("lint_code");
  const sample = INFRA.samples.find((s) => s.tool === pick) ?? INFRA.samples[0];
  return (
    <div>
      <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
        {INFRA.tools.map((t) => (
          <li key={t.name} className="min-w-0 rounded-[var(--card-radius)] bg-raised p-3 ring-1 ring-line">
            <p className="m-0 font-mono text-sm font-semibold text-accent-text">{t.name}</p>
            <p className="m-0 mt-1 text-sm text-secondary">{t.description}</p>
            <p className="m-0 mt-2 flex flex-wrap gap-1 text-xs text-secondary">
              {t.args.length === 0 ? (
                <span className="rounded-full bg-sunken px-2 py-1">인자 없음</span>
              ) : (
                t.args.map((a) => (
                  <span key={a.name} className="rounded-full bg-sunken px-2 py-1 font-mono" title={a.doc}>
                    {a.name}
                    {a.required ? "" : "?"}
                  </span>
                ))
              )}
            </p>
          </li>
        ))}
      </ul>

      <h4 className="m-0 mt-6 text-sm font-bold text-heading">리소스</h4>
      <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
        {INFRA.resources.map((r) => (
          <li key={r.uri} className="rounded-[var(--card-radius)] bg-raised px-3 py-2 ring-1 ring-line">
            <span className="font-mono text-sm font-semibold text-accent-text">{r.uri}</span>
            <span className="ml-2 text-xs text-secondary">{r.description}</span>
          </li>
        ))}
      </ul>

      <h4 className="m-0 mt-6 text-sm font-bold text-heading">실제 호출</h4>
      <p className="m-0 mt-1 text-sm text-secondary">서버를 띄워 SDK 클라이언트로 부른 응답이에요. 왕복 시험이 같은 호출을 매번 확인해요.</p>
      <div className="mt-3 overflow-x-auto">
        <Segment label="도구 고르기" options={SAMPLE_NAMES} value={pick} onChange={setPick} />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <figure className="m-0 min-w-0">
          <figcaption className="mb-2 text-sm font-semibold text-heading">요청</figcaption>
          <pre className="sc-pre" style={{ maxHeight: 320, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {`${sample.tool}\n${JSON.stringify(sample.args, null, 2)}`}
          </pre>
        </figure>
        <figure className="m-0 min-w-0">
          <figcaption className="mb-2 text-sm font-semibold text-heading">응답</figcaption>
          <pre className="sc-pre" style={{ maxHeight: 320, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {sample.result}
          </pre>
        </figure>
      </div>

      <h4 className="m-0 mt-6 text-sm font-bold text-heading">연결</h4>
      <pre className="sc-pre mt-2" style={{ whiteSpace: "pre-wrap" }}>
        {`.mcp.json\n{ "mcpServers": { "ds": { "command": "node", "args": ["tools/ds-mcp/index.ts"] } } }`}
      </pre>
      <p className="m-0 mt-2 text-xs text-secondary">이 레포 안에서만 붙어요. ds-screen 스킬은 도구가 보이면 파일을 읽기 전에 도구부터 불러요.</p>
    </div>
  );
}

// ---------- PR 댓글 ----------

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const SHOWN = L.rules.filter((r) => r.base > 0 || r.head > 0);

function CommentPreview() {
  const [view, setView] = useState<"미리보기" | "원문">("미리보기");
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 flex-1 text-sm text-secondary tabular">
          시연 PR 에 규칙을 일부러 어긴 화면 {L.files.length}개를 넣었을 때 남는 댓글이에요. 같은 PR 에 다시 푸시하면 새 댓글이 아니라 이 댓글이 고쳐져요.
        </p>
        <Segment label="댓글 보기" options={["미리보기", "원문"] as const} value={view} onChange={setView} />
      </div>
      {view === "원문" ? (
        <pre className="sc-pre mt-3" style={{ maxHeight: 520, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {INFRA.comment.md}
        </pre>
      ) : (
        <article className="mt-3 overflow-hidden rounded-[var(--card-radius)] bg-raised ring-1 ring-line-strong">
          <header className="flex items-center gap-2 border-b border-line bg-sunken px-4 py-2">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-accent text-xs font-bold text-accent-on">
              A
            </span>
            <span className="text-sm font-semibold text-heading">github-actions</span>
            <span className="rounded-full px-2 text-xs font-semibold text-secondary ring-1 ring-line-strong">봇</span>
          </header>
          <div className="p-4">
            <h4 className="m-0 flex items-center gap-2 text-lg font-bold text-heading">
              디자인 검사 {L.failed ? "실패" : "통과"}
              <span className={cn("rounded-full px-2 py-1 text-xs font-semibold", L.failed ? "bg-down-soft text-status-negative" : "bg-up-soft text-status-positive")}>{L.failed ? "새 위반 있음" : "새 위반 없음"}</span>
            </h4>
            <p className="m-0 mt-3 text-sm text-heading tabular">
              <strong>점수 {L.score.head}점</strong> (기준 {L.score.base}점, {signed(L.score.head - L.score.base)}) · 레포 전체 {L.repoScore.head}점 (기준 {L.repoScore.base}점)
            </p>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-secondary">
                    <th scope="col" className="border-b border-line p-2">
                      규칙
                    </th>
                    <th scope="col" className="border-b border-line p-2 text-right">
                      기준
                    </th>
                    <th scope="col" className="border-b border-line p-2 text-right">
                      이 PR
                    </th>
                    <th scope="col" className="border-b border-line p-2 text-right">
                      변화
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SHOWN.map((r) => (
                    <tr key={r.id}>
                      <td className="border-b border-line p-2 text-heading">
                        <code className="font-mono text-xs text-accent-text">{r.id}</code> {r.title}
                      </td>
                      <td className="border-b border-line p-2 text-right text-secondary tabular">{r.base}</td>
                      <td className="border-b border-line p-2 text-right text-heading tabular">{r.head}</td>
                      <td className={cn("border-b border-line p-2 text-right font-semibold tabular", r.delta > 0 ? "text-status-negative" : "text-secondary")}>{r.delta === 0 ? "0" : signed(r.delta)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h5 className="m-0 mt-4 text-sm font-bold text-heading tabular">새로 생긴 위반 {L.added.length}건</h5>
            <ul className="m-0 mt-2 list-none p-0">
              {L.added.slice(0, 5).map((v, i) => (
                <li key={`${v.line}-${v.rule}-${i}`} className="border-b border-line py-2 text-sm">
                  <p className="m-0 text-heading">
                    <code className="font-mono text-xs text-accent-text">
                      {v.file}:{v.line}
                    </code>{" "}
                    <code className="font-mono text-xs text-secondary">{v.rule}</code>
                  </p>
                  <p className="m-0 mt-1 text-secondary">
                    {v.message}
                    {v.fixable ? " (자동 수정)" : ""}
                  </p>
                </li>
              ))}
            </ul>
            <p className="m-0 mt-2 text-xs text-secondary tabular">그 밖에 {L.added.length - 5}건이 더 있고, 댓글에는 20건까지 나와요. 고치는 법은 위반마다 한 줄씩 붙어요.</p>

            <h5 className="m-0 mt-4 text-sm font-bold text-heading">시각 회귀</h5>
            <p className="m-0 mt-1 text-sm text-secondary">화면 {INFRA.comment.visualShots}장이 기준 이미지와 같아요. 달라지면 달라진 곳을 빨갛게 칠한 이미지가 아티팩트로 남아요.</p>
          </div>
        </article>
      )}
    </div>
  );
}

// ---------- 점수 추이 ----------

type Point = { label: string; subject: string; score: number; demo?: boolean };
const POINTS: Point[] = [...INFRA.trend.map((p) => ({ label: p.label, subject: p.subject, score: p.score })), { label: "시연 PR", subject: "규칙을 어긴 화면 한 개를 더한 PR", score: L.repoScore.head, demo: true }];

function Trend() {
  const [i, setI] = useState(POINTS.length - 1);
  const cur = POINTS[i];
  return (
    <div>
      <p className="m-0 min-h-11 content-center text-sm text-heading" aria-live="polite">
        <span className="font-mono text-xs text-accent-text">{cur.label}</span> {cur.subject} · <strong className="tabular">{cur.score}점</strong>
      </p>
      <div role="group" aria-label="커밋별 점수" className="mt-3 flex h-40 items-end gap-1">
        {POINTS.map((p, k) => (
          <button
            key={`${p.label}-${k}`}
            type="button"
            aria-label={`${p.label} ${p.score}점`}
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className="group relative flex h-full min-w-0 flex-1 cursor-pointer items-end bg-transparent p-0"
          >
            <span
              className={cn("block w-full rounded-t-[4px] transition-colors", p.demo ? "bg-status-negative" : p.score >= 100 ? "bg-accent" : "bg-line-strong", k === i ? "ring-2 ring-heading" : "")}
              style={{ height: `${Math.max(p.score, 3)}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-secondary">
        <span>처음 커밋</span>
        <span>지금 · 시연 PR</span>
      </div>
      <p className="m-0 mt-3 text-xs text-secondary">커밋마다 그때의 src 를 지금 규칙으로 다시 쟀어요. 위젯을 새 시각 언어로 다시 그리기 전에는 위반이 많아 0점이고, 고친 뒤로 100점이에요. 마지막 막대는 시연 PR 이 들어왔을 때의 레포 점수예요.</p>
    </div>
  );
}

// ---------- 묶음 ----------

function Part({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 first:mt-0">
      <h4 className="m-0 text-base font-bold text-heading">{title}</h4>
      <p className="m-0 mt-1 max-w-[620px] text-sm text-secondary">{note}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function TeamInfra() {
  return (
    <div>
      <Part title="층 도식" note="규칙을 한 곳에 적으면 편집기, 에이전트, PR 이 모두 같은 것을 읽어요. 개인 편집에서 끝나던 하네스를 팀의 PR 까지 넓혔어요.">
        <LayerDiagram />
      </Part>
      <Part title="디자인 시스템 MCP 서버" note="에이전트가 파일을 뒤지지 않고 도구로 규칙, 토큰, 컴포넌트를 물어요. 값은 모두 소스에서 뽑아서 늘 최신이에요.">
        <McpTools />
      </Part>
      <Part title="PR 댓글" note="PR 마다 바뀐 파일을 검사하고 규칙별 표와 점수를 댓글로 남겨요. 위반이 새로 늘면 검사가 실패해요.">
        <CommentPreview />
      </Part>
      <Part title="점수 추이" note="막대를 눌러 커밋별 점수를 봐요.">
        <Trend />
      </Part>
    </div>
  );
}
