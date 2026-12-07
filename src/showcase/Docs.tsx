// 문서 화면. 한 번에 한 장씩 읽어요. 왼쪽은 묶음별 목차, 가운데는 글, 넓은 화면의 오른쪽은 이 장 안의 자리예요.
// 읽는 화면이라 다이얼이 칠하는 판이 아니라 틀의 바탕 위에 바로 놓여요(틀 변수를 스스로 걸어요).
import { useEffect, useMemo, useState, type RefObject } from "react";
import { ArrowLeft16Regular, ArrowRight16Regular, Checkmark16Regular, ChevronDown16Regular, Copy16Regular } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";
import { useCopy } from "./CodeBlock";
import { useFrameVars } from "./frame";
import { anchorsOf, Draw, type Anchor } from "./docs/blocks";
import { CHAPTERS, GROUPS, type Chapter } from "./docs/content";
import { chapterMarkdown } from "./docs/markdown";
import "./docs.css";

const KEY = "doc";
const byId = (id: string | null) => CHAPTERS.find((c) => c.id === id);
const two = (n: number) => String(n).padStart(2, "0");

/** 읽는 장을 주소의 doc 에 담아요. 탭을 떠나면 지워요 */
function useChapter() {
  const [id, setId] = useState(() => byId(new URLSearchParams(window.location.search).get(KEY))?.id ?? CHAPTERS[0].id);
  useEffect(() => {
    const write = (value: string | null) => {
      const q = new URLSearchParams(window.location.search);
      if (value) q.set(KEY, value);
      else q.delete(KEY);
      const qs = q.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
    };
    write(id === CHAPTERS[0].id ? null : id);
    return () => write(null);
  }, [id]);
  return [id, setId] as const;
}

/** 스크롤 위치에 걸린 자리를 알려 줘요 */
function useReadingAt(scroller: RefObject<HTMLDivElement | null>, anchors: Anchor[]) {
  const [current, setCurrent] = useState<string | undefined>(anchors[0]?.id);
  useEffect(() => {
    setCurrent(anchors[0]?.id);
    const root = scroller.current;
    if (!root || anchors.length === 0) return;
    const watcher = new IntersectionObserver(
      (hits) => {
        const first = hits.find((h) => h.isIntersecting);
        if (first) setCurrent(first.target.id);
      },
      { root, rootMargin: "0px 0px -70% 0px" },
    );
    anchors.forEach((a) => {
      const el = document.getElementById(a.id);
      if (el) watcher.observe(el);
    });
    return () => watcher.disconnect();
  }, [scroller, anchors]);
  return current;
}

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

// 한글 소제목은 모노 대문자 대신 작은 고딕으로 둬요
const LABEL = "m-0 text-[12px] font-medium text-tertiary";
const ROW = "relative hit-44 flex min-h-9 w-full cursor-pointer items-center border-0 text-left text-[14px] transition-colors duration-mid";

function Toc({ current, onPick }: { current: string; onPick: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-6">
      {GROUPS.map((g) => (
        <div key={g.label} className="flex flex-col gap-1">
          <p className={cn(LABEL, "mb-1 px-3")}>{g.label}</p>
          {g.ids.map((id) => {
            const on = id === current;
            return (
              <button key={id} type="button" onClick={() => onPick(id)} aria-current={on ? "page" : undefined} className={cn(ROW, "rounded-lg px-3", on ? "dx-on font-semibold text-heading" : "bg-transparent text-secondary hover:text-heading")}>
                {byId(id)?.label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function CopyMarkdown({ chapter }: { chapter: Chapter }) {
  const { copy, copied } = useCopy();
  const Mark = copied ? Checkmark16Regular : Copy16Regular;
  return (
    <button type="button" onClick={() => copy(chapterMarkdown(chapter))} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-4 text-[12px] font-medium text-secondary ring-1 ring-inset ring-line transition-colors duration-mid hover:text-heading hover:ring-line-strong">
      <Mark style={copied ? { color: "var(--status-positive)" } : undefined} />
      {copied ? "복사됨" : "Markdown 복사"}
    </button>
  );
}

/** 문서 화면 */
export function Docs({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const frame = useFrameVars();
  const [id, setId] = useChapter();
  const [menu, setMenu] = useState(false);
  const at = Math.max(0, CHAPTERS.findIndex((c) => c.id === id));
  const chapter = CHAPTERS[at];
  const group = GROUPS.find((g) => g.ids.includes(chapter.id))?.label ?? "";
  const anchors = useMemo(() => anchorsOf(chapter), [chapter]);
  const ids = useMemo(() => new Map(anchors.map((a) => [a.label, a.id])), [anchors]);
  const reading = useReadingAt(scroller, anchors);

  const open = (next: string) => {
    setId(next);
    setMenu(false);
    scroller.current?.scrollTo({ top: 0 });
  };

  // 첫 문단은 한 줄 요약 자리에 크게 놓아요
  const [first, ...rest] = chapter.blocks;
  const lead = first?.kind === "text" ? first.body : null;
  const blocks = lead ? rest : chapter.blocks;
  const prev = CHAPTERS[at - 1];
  const next = CHAPTERS[at + 1];
  const PAGER = "group flex min-h-20 cursor-pointer flex-col justify-center gap-1 rounded-2xl border-0 bg-transparent px-5 ring-1 ring-inset ring-line transition-colors duration-mid hover:ring-line-strong";

  return (
    <div className="dx @container/dx text-[var(--text-default)]" style={frame}>
      <div className="grid gap-x-12 gap-y-6 @3xl/dx:grid-cols-[200px_minmax(0,1fr)] @6xl/dx:grid-cols-[200px_minmax(0,1fr)_200px]">
        <nav aria-label="문서 목차" className="hidden @3xl/dx:block">
          <div className="sticky top-6 max-h-[calc(100dvh-8rem)] overflow-y-auto pb-6">
            <Toc current={chapter.id} onPick={open} />
          </div>
        </nav>

        {/* 좁은 화면: 목차를 접어 두고 지금 장 이름만 보여요 */}
        <div className="@3xl/dx:hidden">
          <button type="button" aria-expanded={menu} onClick={() => setMenu((on) => !on)} className="dx-on flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border-0 px-4 text-left text-[14px] text-heading">
            <span className={LABEL}>목차</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{chapter.label}</span>
            <span className="font-mono text-[12px] text-tertiary tabular">{`${two(at + 1)} / ${two(CHAPTERS.length)}`}</span>
            <ChevronDown16Regular className={cn("transition-transform duration-mid", menu && "rotate-180")} />
          </button>
          {menu ? (
            <nav aria-label="문서 목차" className="mt-4 px-1 pb-2">
              <Toc current={chapter.id} onPick={open} />
            </nav>
          ) : null}
        </div>

        <article key={chapter.id} className="dx-in @container/art w-full min-w-0 max-w-[760px] pb-8 @6xl/dx:mx-auto">
          <header className="flex flex-col gap-4 border-b border-line pb-8">
            <div className="flex items-center justify-between gap-3">
              <p className={cn(LABEL, "flex flex-wrap items-center gap-x-2")}>
                <span>문서</span>
                <span aria-hidden>/</span>
                <span>{group}</span>
                <span className="hidden font-mono tabular @3xl/dx:inline">{`· ${two(at + 1)}/${two(CHAPTERS.length)}`}</span>
              </p>
              <CopyMarkdown chapter={chapter} />
            </div>
            <h1 className="m-0 text-[28px] font-bold leading-tight tracking-[-0.035em] text-heading @3xl/dx:text-[36px]">{chapter.label}</h1>
            {lead ? <p className="m-0 text-[18px] leading-[1.7] text-secondary">{lead}</p> : null}
            {anchors.length > 0 ? (
              <ul aria-label="이 장에서" className="m-0 flex list-none flex-wrap gap-x-4 p-0 @6xl/dx:hidden">
                {anchors.map((a, n) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => jump(a.id)} className={cn(ROW, "w-auto gap-2 bg-transparent p-0 text-secondary hover:text-heading")}>
                      <span className="font-mono text-[12px] text-tertiary tabular">{two(n + 1)}</span>
                      {a.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          <div className="flex flex-col gap-6 pt-8">
            {blocks.map((b, i) => (
              <Draw key={i} block={b} ids={ids} />
            ))}
          </div>

          <nav aria-label="이전 장과 다음 장" className="mt-16 grid gap-3 border-t border-line pt-8 @xl/art:grid-cols-2">
            {prev ? (
              <button type="button" onClick={() => open(prev.id)} className={cn(PAGER, "items-start text-left")}>
                <span className="flex items-center gap-1 text-[12px] text-tertiary">
                  <ArrowLeft16Regular /> 이전
                </span>
                <span className="text-[16px] font-semibold text-heading">{prev.label}</span>
              </button>
            ) : (
              <span className="hidden @xl/art:block" />
            )}
            {next ? (
              <button type="button" onClick={() => open(next.id)} className={cn(PAGER, "items-end text-right")}>
                <span className="flex items-center gap-1 text-[12px] text-tertiary">
                  다음 <ArrowRight16Regular />
                </span>
                <span className="text-[16px] font-semibold text-heading">{next.label}</span>
              </button>
            ) : null}
          </nav>
        </article>

        {anchors.length > 0 ? (
          <aside aria-label="이 장에서" className="hidden @6xl/dx:block">
            <div className="sticky top-6 flex flex-col">
              <p className={cn(LABEL, "mb-3")}>이 장에서</p>
              {anchors.map((a) => {
                const on = a.id === reading;
                return (
                  <button key={a.id} type="button" onClick={() => jump(a.id)} aria-current={on ? "location" : undefined} className={cn(ROW, "border-l border-solid bg-transparent pl-3", on ? "border-l-accent text-heading" : "border-l-line text-secondary hover:text-heading")}>
                    {a.label}
                  </button>
                );
              })}
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
