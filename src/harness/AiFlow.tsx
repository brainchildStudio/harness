import { ArrowDown20Regular, ArrowLeft20Regular, ArrowRight20Regular, Checkmark16Filled, Pause20Filled, Play20Filled } from "@fluentui/react-icons";
// 공통 조각
import { cn } from "@/ui/cn";
import { useTokens } from "@/tokens/useTokens";
import { HARNESS } from "./data.generated";
import { useState, useEffect } from "react";

const FOUND = Number(/규칙 위반 (\d+)건/.exec(HARNESS.hook.violating.stderr)?.[1] ?? 0);

type Node = { id: number; file: string; title: string; note: string };
// 흐름의 단계 카드
const NODES: Node[] = [
  { id: 1, title: "규칙 원천", file: "rules/rules.ts", note: `규칙 ${HARNESS.rules.length}개. 이유, 좋은 예, 나쁜 예를 한 곳에 적어요` },
  { id: 2, title: "읽는 글", file: "llms.txt · DESIGN.md · ds-screen", note: "같은 원천에서 만들어서 사람과 AI 가 같은 말을 읽어요" },
  { id: 3, title: "Claude 가 화면 작성", file: "@/ui · 토큰", note: "규칙을 읽고 컴포넌트와 토큰으로만 짜요" },
  { id: 4, title: "훅이 검사", file: "ds-lint --json", note: "편집한 파일 하나만 바로 검사해요" },
  { id: 5, title: "되돌려 보냄", file: "종료 코드 2", note: "위반과 고치는 법을 Claude 에게 돌려줘요" },
  { id: 6, title: "통과", file: "종료 코드 0", note: "위반 0건이면 아무 말 없이 끝나요" },
];

/** 한 번 돌려 볼 때의 순서. 3 과 4 를 두 번 지나가요. */
const RUN: { node: number; text: string; found: number | null }[] = [
  { node: 1, text: "규칙은 사람이 한 곳에만 적어요.", found: null },
  { node: 2, text: "llms.txt, DESIGN.md, 스킬이 그 원천에서 만들어져요.", found: null },
  { node: 3, text: "Claude 가 읽은 규칙 안에서 화면을 써요.", found: null },
  { node: 4, text: `저장하자마자 훅이 파일을 검사해서 ${FOUND}건을 찾아요.`, found: FOUND },
  { node: 5, text: "위반 목록과 고치는 법이 Claude 에게 돌아가요.", found: FOUND },
  { node: 3, text: "Claude 가 안내대로 고쳐서 다시 저장해요.", found: null },
  { node: 4, text: "다시 검사해서 위반이 0건이에요.", found: 0 },
  { node: 6, text: "통과. 사람이 확인할 것은 값이 아니라 의도예요.", found: 0 },
];

/** 화살표 자리: 1, 2 는 오른쪽, 3 은 아래, 4, 5 는 왼쪽 */
const ARROW = ["top-1/2 -right-4 -translate-y-1/2", "top-1/2 -right-4 -translate-y-1/2", "-bottom-4 left-1/2 -translate-x-1/2", "top-1/2 -left-4 -translate-y-1/2", "top-1/2 -left-4 -translate-y-1/2"];
const POS = ["md:col-start-1 md:row-start-1", "md:col-start-2 md:row-start-1", "md:col-start-3 md:row-start-1", "md:col-start-3 md:row-start-2", "md:col-start-2 md:row-start-2", "md:col-start-1 md:row-start-2"];

export function AiFlow() {
  const { dials } = useTokens();
  const calm = dials.motion === "off";
  const [i, setI] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (i >= RUN.length - 1) setPlaying(false);
      else setI(i + 1);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [playing, i]);

  const cur = i >= 0 ? RUN[i] : null;
  const visited = new Set(RUN.slice(0, i + 1).map((r) => r.node));
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (i >= RUN.length - 1) setI(-1);
    setPlaying(true);
    if (i < 0 || i >= RUN.length - 1) setI(0);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 min-h-11 flex-1 content-center text-sm text-heading" aria-live="polite">
          {cur ? cur.text : "화면 한 장이 규칙을 지나가는 길이에요. 돌려 보면 한 칸씩 밝아져요."}
        </p>
        <button
          type="button"
          onClick={toggle}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--button-radius)] bg-accent-soft px-4 text-sm font-semibold text-accent-text"
        >
          {playing ? <Pause20Filled aria-hidden /> : <Play20Filled aria-hidden />}
          {playing ? "멈추기" : i >= RUN.length - 1 ? "다시 돌려 보기" : "돌려 보기"}
        </button>
      </div>

      <ol className="m-0 mt-4 grid list-none gap-3 p-0 md:grid-cols-3 md:grid-rows-2">
        {NODES.map((n, k) => {
          const active = cur?.node === n.id;
          const done = visited.has(n.id) && !active;
          return (
            <li key={n.id} className={cn("relative min-w-0", POS[k])}>
              <div className={cn("h-full rounded-[var(--card-radius)] p-4 ring-1 transition-all", calm ? "duration-0" : "duration-mid", active ? "bg-accent-soft ring-2 ring-accent" : "bg-raised ring-line")}>
                <div className="flex items-center gap-2">
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold tabular", done ? "bg-accent text-accent-on" : "bg-raised text-heading ring-1 ring-line-strong")}>
                    {done ? <Checkmark16Filled aria-hidden className="size-3" /> : n.id}
                  </span>
                  <h4 className="m-0 min-w-0 text-sm font-bold text-heading">{n.title}</h4>
                </div>
                <p className="m-0 mt-2 font-mono text-xs text-accent-text">{n.file}</p>
                <p className="m-0 mt-2 text-sm text-secondary">{n.note}</p>
                {n.id === 4 && active && cur && cur.found !== null ? (
                  <p className={cn("m-0 mt-2 text-sm font-semibold tabular", cur.found ? "text-status-negative" : "text-status-positive")}>위반 {cur.found}건</p>
                ) : null}
              </div>
              {k < 5 ? (
                <span aria-hidden className={cn("absolute z-10 hidden size-6 place-items-center rounded-full bg-raised text-tertiary ring-1 ring-line md:grid", ARROW[k])}>
                  {k < 2 ? <ArrowRight20Regular className="size-4" /> : k === 2 ? <ArrowDown20Regular className="size-4" /> : <ArrowLeft20Regular className="size-4" />}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="m-0 mt-3 text-xs text-secondary">5 번에서 위반이 돌아오면 3 번으로 다시 가요. 0건이 될 때까지 이 둘레를 돌아요.</p>

      <h4 className="m-0 mt-8 text-base font-bold text-heading">훅 실측</h4>
      <p className="m-0 mt-1 text-sm text-secondary">편집 도구가 쓰는 입력 JSON 을 훅에 그대로 흘려서 나온 출력이에요. scripts/measure-hook.sh 로 다시 잴 수 있어요.</p>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        {[
          { name: "규칙을 어긴 파일", run: HARNESS.hook.violating },
          { name: "깨끗한 파일", run: HARNESS.hook.clean },
        ].map(({ name, run }) => (
          <figure key={name} className="m-0 min-w-0">
            <figcaption className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold text-heading">
              {name}
              <span className={cn("text-xs tabular", run.code === 2 ? "text-status-negative" : "text-status-positive")}>종료 코드 {run.code}</span>
            </figcaption>
            <pre className="sc-pre" style={{ maxHeight: 280, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {`입력  ${run.input}\n\n${run.stderr ? run.stderr : "출력  (비어 있음)"}`}
            </pre>
          </figure>
        ))}
      </div>
    </div>
  );
}
