import { ArrowRepeatAll20Regular, Checkmark16Filled, Pause20Filled, Play20Filled } from "@fluentui/react-icons";
// 공통 조각
import { cn } from "@/ui/cn";
import { useTokens } from "@/tokens/useTokens";
import { Console, ConsoleTabs } from "./Console";
import { HARNESS } from "./data.generated";
import { useState, useEffect } from "react";

const FOUND = Number(/규칙 위반 (\d+)건/.exec(HARNESS.hook.violating.stderr)?.[1] ?? 0);

type Node = { id: number; file: string; title: string; note: string };
// 흐름의 단계
const NODES: Node[] = [
  { id: 1, title: "규칙 원천", file: "rules/rules.ts", note: `규칙 ${HARNESS.rules.length}개. 이유, 좋은 예, 나쁜 예를 한 곳에 적어요` },
  { id: 2, title: "읽는 글", file: "llms.txt · DESIGN.md · ds-screen", note: "같은 원천에서 만들어서 사람과 AI 가 같은 말을 읽어요" },
  { id: 3, title: "Claude 가 화면 작성", file: "@/ui · 토큰", note: "규칙을 읽고 컴포넌트와 토큰으로만 짜요" },
  { id: 4, title: "훅이 검사", file: "ds-lint --json", note: "편집한 파일 하나만 바로 검사해요" },
  { id: 5, title: "되돌려 보냄", file: "종료 코드 2", note: "위반과 고치는 법을 Claude 에게 돌려줘요" },
  { id: 6, title: "통과", file: "종료 코드 0", note: "위반 0건이면 아무 말 없이 끝나요" },
];
const HEAD = NODES.slice(0, 2);
const LOOP = NODES.slice(2, 5);
const TAIL = NODES.slice(5);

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
/** 두 번째로 훅을 지나는 순서부터는 깨끗한 파일의 출력을 보여 줘요 */
const SECOND_PASS = 6;

const FILES = ["규칙을 어긴 파일", "깨끗한 파일"] as const;
type File = (typeof FILES)[number];
const OUTPUT: Record<File, { code: number; stderr: string; input: string }> = { "규칙을 어긴 파일": HARNESS.hook.violating, "깨끗한 파일": HARNESS.hook.clean };

/** 훅 출력 한 줄. 위반 줄은 고치는 법을 흐리게 나눠 보여요 */
function Line({ text }: { text: string }) {
  if (!text.startsWith("- ")) return <span className="block">{text}</span>;
  const [what, how] = text.slice(2).split(" -> ");
  const [where, rule, ...rest] = what.split(" ");
  return (
    <span className="mt-2 block pl-4 -indent-4">
      <span className="hx-bad">- </span>
      <span className="hx-dim">{where}</span> <span className="hx-key">{rule}</span> {rest.join(" ")}
      {how ? <span className="hx-dim block indent-0">→ {how}</span> : null}
    </span>
  );
}

function Step({ n, active, done, found, calm }: { n: Node; active: boolean; done: boolean; found: number | null; calm: boolean }) {
  return (
    <li className={cn("relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 rounded-[var(--card-radius)] px-3 py-3 transition-colors", calm ? "duration-0" : "duration-mid", active && "bg-accent-soft ring-1 ring-accent")}>
      <span className={cn("grid size-6 place-items-center rounded-full text-xs font-bold tabular", done ? "bg-accent text-accent-on" : active ? "bg-raised text-accent-text ring-2 ring-accent" : "bg-raised text-heading ring-1 ring-line-strong")}>
        {done ? <Checkmark16Filled aria-hidden className="size-3" /> : n.id}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="m-0 text-base font-bold text-heading">{n.title}</h3>
          <span className="font-mono text-xs text-accent-text">{n.file}</span>
        </div>
        <p className="m-0 mt-1 text-xs text-secondary">{n.note}</p>
        {n.id === 4 && active && found !== null ? <p className={cn("m-0 mt-1 text-base font-semibold tabular", found ? "text-status-negative" : "text-status-positive")}>위반 {found}건</p> : null}
      </div>
    </li>
  );
}

export function AiFlow() {
  const { dials } = useTokens();
  const calm = dials.motion === "off";
  const [i, setI] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<File>("규칙을 어긴 파일");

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
  // 돌려 보는 동안에는 판이 지금 순서를 따라가요
  const file: File = cur ? (i >= SECOND_PASS ? "깨끗한 파일" : "규칙을 어긴 파일") : picked;
  const run = OUTPUT[file];
  const step = (n: Node) => <Step key={n.id} n={n} calm={calm} active={cur?.node === n.id} done={visited.has(n.id) && cur?.node !== n.id} found={cur?.found ?? null} />;

  return (
    <div className="grid gap-8 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @4xl:gap-12">
      {/* 길: 규칙이 화면이 될 때까지 지나는 여섯 단계 */}
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <button type="button" onClick={toggle} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--button-radius)] border-0 bg-accent px-4 text-base font-semibold text-accent-on">
            {playing ? <Pause20Filled aria-hidden /> : <Play20Filled aria-hidden />}
            {playing ? "멈춤" : i >= RUN.length - 1 ? "다시 돌려 보기" : "돌려 보기"}
          </button>
          <p className="m-0 min-h-11 min-w-0 flex-1 content-center text-base text-heading" aria-live="polite">
            {cur ? cur.text : "화면 한 장이 규칙을 지나가는 길이에요."}
          </p>
        </div>

        <ol className="m-0 mt-4 list-none space-y-1 p-0">
          {HEAD.map(step)}
          <li className="rounded-[var(--card-radius)] border border-dashed border-line-strong p-1">
            <p className="m-0 flex items-center justify-end gap-2 px-2 pt-1 text-xs font-semibold text-secondary">
              <ArrowRepeatAll20Regular aria-hidden className="size-4" />
              0건이 될 때까지 반복
            </p>
            <ol className="m-0 list-none space-y-1 p-0">{LOOP.map(step)}</ol>
          </li>
          {TAIL.map(step)}
        </ol>
      </div>

      {/* 실측: 훅이 실제로 낸 출력 */}
      <div className="flex min-w-0 flex-col">
        <Console
          className="grow"
          maxHeight={440}
          title="PostToolUse 훅"
          right={
            <ConsoleTabs
              label="훅에 넣은 파일"
              options={FILES}
              value={file}
              onChange={(f) => {
                setPlaying(false);
                setI(-1);
                setPicked(f);
              }}
            />
          }
        >
          <span className="hx-dim block">입력</span>
          <span className="block">{run.input}</span>
          <span className="hx-dim mt-4 block">출력</span>
          {run.stderr ? run.stderr.split("\n").map((t, k) => <Line key={k} text={t} />) : <span className="block">(비어 있음)</span>}
          <span className={cn("mt-4 block font-semibold", run.code === 2 ? "hx-bad" : "hx-good")}>
            종료 코드 {run.code} · {run.code === 2 ? "Claude 에게 되돌려 보내요" : "아무 말 없이 통과해요"}
          </span>
        </Console>
        <p className="m-0 mt-3 text-xs text-secondary">편집 도구가 쓰는 입력 JSON 을 훅에 그대로 흘려서 나온 출력이에요. scripts/measure-hook.sh 로 다시 잴 수 있어요.</p>
      </div>
    </div>
  );
}
