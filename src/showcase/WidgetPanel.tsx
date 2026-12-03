// 위젯 상세: 머리, 메타, 미리보기와 다시 재생, 설명, 사용법과 소스 탭, 경로와 복사
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { componentCategories, loadSource, widgetCategories, type Entry } from "@/catalog";
import { resolveToken } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Tabs } from "@/ui";
import { CodeLines, CopyButton } from "./CodeBlock";
import type { DialMode } from "./dialView";
import { SideSheet } from "./SideSheet";
import { AiTab, RulesTab } from "./WidgetInspect";
// 움직임
import { motion } from "motion/react";
// 아이콘
import { ArrowCounterclockwise16Regular, Tag16Regular } from "@fluentui/react-icons";

const SIZE_LABEL = { small: "작게 · 1×1", medium: "중간 · 2×1", large: "크게 · 2×2", xlarge: "아주 크게 · 4×2" } as const;
/** 미리보기 칸의 원래 크기. 격자 한 칸이 196px, 칸 사이가 16px 이에요 */
const FRAME = { small: [196, 196], medium: [408, 196], large: [408, 408], xlarge: [820, 408] } as const;

type View = "usage" | "source" | "tokens" | "rules" | "ai";
const isColor = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

/** 미리보기. 칸 폭보다 크면 줄여서 맞추고, 다시 재생을 누르면 위젯을 새로 붙여 들어오는 움직임을 한 번 더 보여요 */
function Preview({ entry }: { entry: Entry }) {
  const [replay, setReplay] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [w, h] = FRAME[entry.size];
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth - 32));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // 칸보다 넓으면 줄이고, 넓은 패널에서는 작은 위젯을 최대 1.6배까지 키워 보여요
  const scale = avail > 0 ? Math.min(1.6, avail / w) : 1;
  return (
    <div ref={box} className="relative grid place-items-center rounded-xl bg-widget-page px-4 py-10 ring-1 ring-inset ring-widget-ring">
      <button type="button" aria-label="움직임 다시 재생" title="다시 재생" onClick={() => setReplay((n) => n + 1)} className="absolute right-1 top-1 z-10 grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-[var(--text-subtle)] hover:bg-accent-soft hover:text-[var(--text-default)]">
        {/* 한 번에 한 바퀴, 화살표가 가리키는 쪽으로 돌아요 */}
        <motion.span animate={{ rotate: -360 * replay }} className="grid" transition={{ type: "spring", stiffness: 180, damping: 20 }}>
          <ArrowCounterclockwise16Regular />
        </motion.span>
      </button>
      <div style={{ width: w * scale, height: h * scale }}>
        <div className="shelf-grid origin-top-left" style={{ width: w, height: h, transform: `scale(${scale})` }}>
          <div className="grid grid-cols-[repeat(auto-fill,196px)] gap-4 [grid-auto-rows:196px]">
            <Suspense fallback={null}>
              <entry.Component key={replay} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 이 칸이 쓰는 토큰을 컴포넌트 → 시맨틱 → 원시 순서로 풀어서 보여 줘요 */
function TokenList({ entry }: { entry: Entry }) {
  const { tokens } = useTokens();
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-3">
      {entry.tokens.map((name) => {
        const chain = resolveToken(name, tokens);
        if (!chain) return null;
        return (
          <li key={name} className="flex items-center gap-3 rounded-[var(--radius-2)] px-3 py-2 ring-1 ring-inset ring-line">
            {isColor(chain.value) ? <span className="size-6 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: chain.value }} /> : <span className="size-6 shrink-0" aria-hidden />}
            <div className="min-w-0 flex-1">
              <div className="truncate font-mono text-[12px] text-[var(--text-default)]">{chain.links.map((l) => l.name).join("  →  ")}</div>
              <div className="font-mono text-[12px] text-[var(--text-subtle)]">{chain.value}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** 쓰는 법 탭의 예시 코드 */
// 설치 명령으로 받으면 위젯은 src/widgets/<분야>/<파일>.tsx 에 들어와요. 사용법도 그 경로로 보여 줘요.
const usageOf = (name: string, file?: string) =>
  [`import { ${name} } from "@/widgets/${file ?? ""}";`, "", "export const Home = () => (", '  <main className="shelf-grid">', '    <div className="bento">', `      <${name} />`, "    </div>", "  </main>", ");"].join("\n");

/** 위젯 상세 시트. 다이얼과 같은 자리에 붙고, 닫으면 다이얼이 돌아와요 */
export function WidgetPanel({ at, entry, onClose }: { at: DialMode | "sheet"; entry: Entry; onClose: () => void }) {
  const [view, setView] = useState<View>(entry.file ? "usage" : "tokens");
  const [source, setSource] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let current = true;
    loadSource(entry).then((text) => {
      if (current) setSource(text);
    });
    return () => {
      current = false;
    };
  }, [entry]);

  const category = [...widgetCategories, ...componentCategories].find((c) => c.slug === entry.category && (!c.domain || c.domain === entry.domain))?.name ?? "";
  const name = source?.match(/export function (\w+)/)?.[1] ?? "Widget";
  const usage = usageOf(name, entry.file);
  const items: { value: View; label: string }[] = [...(entry.file ? [{ value: "usage" as const, label: "사용법" }, { value: "source" as const, label: "소스" }] : []), { value: "tokens", label: "토큰" }, ...(entry.file ? [{ value: "rules" as const, label: "규칙" }, { value: "ai" as const, label: "AI" }] : [])];
  const code = view === "source" ? (source ?? "") : usage;
  const path = view === "source" ? `src/widgets/${entry.file}.tsx` : "src/dashboard.tsx";

  return (
    <SideSheet wide at={at} id="widget-panel" label={`${entry.title} 상세`} title={entry.title} onClose={onClose}>
      <div className="flex flex-col gap-4 pt-4">
        <div className="flex items-center gap-2 text-[14px] text-[var(--text-subtle)]">
          <Tag16Regular style={{ color: "var(--accent-text)" }} />
          {category}
          <span aria-hidden>·</span>
          {SIZE_LABEL[entry.size]}
        </div>

        <Preview entry={entry} />

        <p className="m-0 text-[14px] leading-relaxed text-[var(--text-muted)]">{entry.description}</p>

        {entry.file && entry.domain ? <Install command={`npx shadcn@latest add ${location.origin}/r/${entry.domain}-${entry.id}.json`} /> : null}

        <div className="overflow-hidden rounded-xl ring-1 ring-inset ring-widget-ring">
          <div className="border-b border-line px-2">
            <Tabs items={items} value={view} onChange={setView} label="위젯 상세" />
          </div>
          {view === "usage" || view === "source" ? (
            <div className="flex items-center gap-2 border-b border-line pl-4 pr-1">
              <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--text-subtle)]">{path}</span>
              <CopyButton text={code} />
            </div>
          ) : null}
          {view === "tokens" ? <TokenList entry={entry} /> : view === "rules" ? <RulesTab entry={entry} /> : view === "ai" ? <AiTab entry={entry} name={name} /> : view === "source" && source === undefined ? <p className="m-0 p-4 text-[14px] text-[var(--text-subtle)]">소스를 불러오고 있어요</p> : <CodeLines code={code} />}
        </div>
      </div>
    </SideSheet>
  );
}

/** 위젯 받기. 명령 한 줄로 위젯과 쓰는 공용 코드, 토큰, 패키지가 함께 들어와요. */
function Install({ command }: { command: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[14px] font-semibold text-heading">내 프로젝트로 받기</p>
      <div className="flex items-center gap-2 rounded-xl py-1 pl-4 pr-1 ring-1 ring-inset ring-widget-ring">
        <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--text-muted)]">{command}</code>
        <CopyButton text={command} />
      </div>
      <p className="m-0 text-[12px] text-[var(--text-subtle)]">shadcn 을 쓰는 React 프로젝트에서 돌려요. 모션 도구와 토큰, 필요한 패키지가 같이 들어와요.</p>
    </div>
  );
}
