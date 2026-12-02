// 구조는 참고 키트의 문서 화면(왼쪽 목차, 번호 단계, 속성 표, 크기 도식)을 옮기고, 내용은 이 하네스에 맞게 새로 쓴 것
import { type ReactNode, type RefObject, useEffect, useState } from "react";
import { HARNESS } from "@/harness/data.generated";
import { cn } from "@/ui/kit/lib/utils";
import { CodeLines, CopyButton } from "./CodeBlock";

const SECTIONS = [
  { id: "start", label: "시작하기" },
  { id: "grid", label: "격자와 크기" },
  { id: "use", label: "위젯 쓰기" },
  { id: "props", label: "속성" },
  { id: "write", label: "위젯 만들기" },
  { id: "theme", label: "다이얼과 테마" },
  { id: "tokens", label: "색과 토큰" },
  { id: "rules", label: "규칙과 검사" },
] as const;

const INSTALL = `pnpm install
pnpm dev`;

const SCRIPTS: [string, string][] = [
  ["pnpm dev", "개발 서버를 켜요"],
  ["pnpm build", "타입 검사 뒤에 빌드해요"],
  ["pnpm test", "토큰 엔진과 검사기 테스트를 돌려요"],
  ["pnpm ds-lint <파일>", "화면 파일이 규칙을 지키는지 검사해요"],
  ["pnpm rules:build", "규칙 원천에서 llms.txt 와 DESIGN.md 를 다시 만들어요"],
];

const GRID = `.shelf-grid > .bento {
  /* 행 높이 196px, 칸 사이 16px, 열은 폭에 맞춰 늘어요 */
}`;

const USE = `import { SpendingWidget, WatchlistWidget } from "@/widgets";

export function Dashboard() {
  return (
    <div className="shelf-grid">
      <div className="bento">
        <SpendingWidget index={0} />
        <WatchlistWidget index={1} />
      </div>
    </div>
  );
}`;

const WRITE = `import { Airplane20Filled } from "@fluentui/react-icons";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT0 } from "@/format";

export function SavingsGoalWidget({ index }: { index?: number }) {
  return (
    <Widget size="small" index={index} label="여행 적금">
      <WidgetHeader icon={<Airplane20Filled />} tint="series-2" title="여행 적금" subtitle="6월 15일 출발" />
      <AnimatedNumber value={0.82} format={PCT0} className="num-md text-heading" />
    </Widget>
  );
}`;

const REGISTER = `// src/widgets/index.ts
export { SavingsGoalWidget } from "./finance/savings-goal";

// src/catalog/index.ts
{ id: "savings", file: "savings-goal", title: "여행 적금", description: "적금을 비행 길로 그렸어요", size: "small", category: "goal", tokens: ["widget.surface", "accent.default"], Component: SavingsGoalWidget },`;

const THEME = `import { useTokens } from "@/tokens/useTokens";

export function ThemeToggle() {
  const { dials, set } = useTokens();
  const dark = dials.theme === "dark";
  return (
    <button type="button" onClick={() => set({ theme: dark ? "light" : "dark" })}>
      {dark ? "라이트로 바꾸기" : "다크로 바꾸기"}
    </button>
  );
}`;

const TOKEN_USE = `<div className="bg-[var(--surface-raised)] text-[var(--text-default)]">
  <span className="text-[var(--text-muted)]">지난달보다</span>
  <span style={{ color: "var(--accent-default)" }}>+2.31%</span>
</div>`;

type Row = [name: string, type: string, def: string, note: string];

const WIDGET_PROPS: Row[] = [
  ["size", "small | medium | large | xlarge", "필수", "격자에서 차지하는 칸이에요. 1x1, 2x1, 2x2, 4x2"],
  ["index", "number", "0", "격자 안의 순서예요. 등장 시간 차이를 정해요"],
  ["label", "string", "없음", "스크린 리더가 읽는 이름이에요"],
  ["glow", "boolean | 옵션", "없음", "올려 두면 뒤에 빛이 번져요"],
  ["glowActive", "boolean", "false", "올리지 않아도 빛을 켜 둬요. 실시간 상태에 써요"],
  ["pressable", "boolean", "false", "누르면 살짝 눌려요. 안에 버튼이 있는 위젯은 꺼요"],
  ["onPress", "() => void", "없음", "위젯을 눌렀을 때 불려요"],
  ["beam", "boolean | 옵션", "없음", "테두리를 따라 빛이 돌아요"],
  ["surfaceClassName", "string", "없음", "바탕을 통째로 바꿀 때 써요"],
  ["className", "string", "없음", "바깥 래퍼에 붙는 클래스예요"],
];

const HEADER_PROPS: Row[] = [
  ["icon", "ReactNode", "없음", "색 칩 안의 아이콘이에요"],
  ["title", "ReactNode", "필수", "위젯 이름이에요"],
  ["subtitle", "ReactNode", "없음", "이름 아래 회색 한 줄이에요"],
  ["tint", "string", "accent", "칩 색이에요. series-1 같은 토큰 이름을 써요"],
  ["extra", "ReactNode", "없음", "오른쪽 끝에 붙는 칸이에요"],
];

const NUMBER_PROPS: Row[] = [
  ["value", "number", "필수", "보여 줄 숫자예요"],
  ["format", "Intl 형식", "없음", "천 단위, 퍼센트 같은 형식이에요"],
  ["prefix, suffix", "string", "없음", "숫자 앞뒤에 붙는 글자예요"],
  ["trend", "-1 | 0 | 1", "자동", "자릿수가 돌아가는 방향이에요"],
  ["willChange", "boolean", "false", "초당 여러 번 바뀌는 숫자에만 켜요"],
];

const SIZES = [
  { name: "small", cols: 1, rows: 1, label: "1x1" },
  { name: "medium", cols: 2, rows: 1, label: "2x1" },
  { name: "large", cols: 2, rows: 2, label: "2x2" },
  { name: "xlarge", cols: 4, rows: 2, label: "4x2" },
] as const;

const DIALS: [string, string][] = [
  ["hue, primary, secondary", "브랜드 색. 프리셋을 고르면 hex 로 들어와요"],
  ["neutral", "중성색 온도. cool, neutral, warm"],
  ["paper", "밝은 테마의 바탕. tint, white, ink"],
  ["pairing", "글꼴 짝. pretendard, geist, manrope"],
  ["radius, scale", "모서리 0~20px, 큰 숫자 90~130%"],
  ["density, motion", "밀도 compact, regular, airy. 모션 off, calm, lively"],
  ["theme, trend", "라이트나 다크. 등락색 kr 은 상승 빨강, global 은 상승 초록"],
];

const LAYERS: [string, string, string][] = [
  ["원시", "색 램프, 간격, 글자 크기처럼 값만 있는 층이에요", "accent 50~950, space 4~128"],
  ["시맨틱", "쓰임으로 이름 붙인 층이에요. 다이얼이 이 층을 바꿔요", "accent.default, text.muted, trend.up"],
  ["컴포넌트", "컴포넌트가 시맨틱을 골라 쥔 층이에요", "widget.surface, button.radius, card.bg"],
];

function useActiveSection(scroller: RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { root, rootMargin: "0px 0px -70% 0px" },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [scroller]);
  return active;
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-accent-soft px-1 py-px font-mono text-[12px] text-accent-text">{children}</code>;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 pt-10 first:pt-0">
      <h2 className="m-0 mb-3 text-[18px] font-semibold text-heading">{title}</h2>
      {children}
    </section>
  );
}

function Step({ n, title, last, children }: { n: number; title: string; last?: boolean; children: ReactNode }) {
  return (
    <div className="relative flex gap-4 pb-6 last:pb-0">
      {last ? null : <span aria-hidden className="absolute bottom-1 left-[11px] top-7 w-px bg-line" />}
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent-text tabular">{n}</span>
      <div className="min-w-0 flex-1 pt-1">
        <div className="mb-2 text-[14px] font-semibold text-heading">{title}</div>
        {children}
      </div>
    </div>
  );
}

function Snippet({ code, file }: { code: string; file?: string }) {
  return (
    <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-inset ring-widget-ring">
      <div className="flex items-center gap-2 border-b border-line pl-4 pr-1">
        <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-tertiary">{file ?? "터미널"}</span>
        <CopyButton text={code} />
      </div>
      <CodeLines code={code} />
    </div>
  );
}

function PropTable({ rows }: { rows: Row[] }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl ring-1 ring-inset ring-line">
      <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-line text-[12px] text-tertiary">
            {["이름", "형식", "기본값", "설명"].map((h) => (
              <th key={h} className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, type, def, note]) => (
            <tr key={name} className="border-b border-line last:border-0 align-top">
              <td className="px-3 py-2 font-mono text-[12px] text-heading">{name}</td>
              <td className="px-3 py-2 font-mono text-[12px] text-secondary">{type}</td>
              <td className="px-3 py-2 text-[12px] text-tertiary">{def}</td>
              <td className="px-3 py-2 text-secondary">{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SizeDiagram() {
  const cell = 16;
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {SIZES.map((s) => (
        <div key={s.name} className="flex flex-col rounded-xl p-3 ring-1 ring-inset ring-line">
          <div className="grid h-[72px] place-items-center">
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${s.cols}, ${cell}px)` }} aria-hidden>
              {Array.from({ length: s.cols * s.rows }, (_, i) => (
                <span key={i} className="rounded bg-accent-soft" style={{ height: s.cols > 2 ? cell / 2 : cell }} />
              ))}
            </div>
          </div>
          <div className="mt-2 font-mono text-[12px] text-heading">{s.name}</div>
          <div className="text-[12px] text-tertiary tabular">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

const P = "m-0 text-[14px] leading-relaxed text-secondary";

/** 문서 화면. 왼쪽 목차는 스크롤을 따라 지금 읽는 절을 짚어요 */
export function Docs({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const active = useActiveSection(scroller);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[176px_minmax(0,1fr)]">
      <nav aria-label="이 페이지" className="hidden lg:block">
        <div className="sticky top-6">
          <div className="mb-2 px-3 text-[12px] font-semibold text-tertiary">이 페이지</div>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={active === s.id ? "true" : undefined}
                  className={cn("min-h-11 w-full cursor-pointer rounded-lg border-0 px-3 text-left text-[14px] transition-colors duration-mid", active === s.id ? "bg-accent-soft font-semibold text-accent-text" : "bg-transparent text-secondary hover:bg-accent-soft")}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <article className="min-w-0 max-w-[680px]">
        <Section id="start" title="시작하기">
          <p className={P}>이 하네스는 금융과 쇼핑 위젯, 공통 컴포넌트를 한 토큰 엔진에 묶은 예시 레포예요. 받은 파일은 그대로 고쳐 써요.</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { v: `${HARNESS.rules.length}개`, l: "디자인 규칙" },
              { v: "12개", l: "다이얼 값" },
              { v: "4.5:1", l: "글자 대비 기준" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl px-3 py-3 ring-1 ring-inset ring-line">
                <div className="text-[22px] font-semibold leading-none text-heading tabular">{s.v}</div>
                <div className="mt-1 text-[12px] text-tertiary">{s.l}</div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Step n={1} title="설치와 실행">
              <p className={P}>
                패키지 관리자는 <Code>pnpm</Code> 하나만 써요.
              </p>
              <Snippet code={INSTALL} />
            </Step>
            <Step n={2} title="자주 쓰는 명령" last>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {SCRIPTS.map(([cmd, note]) => (
                  <li key={cmd} className="flex flex-wrap items-baseline gap-x-3 text-[14px] text-secondary">
                    <Code>{cmd}</Code>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </Step>
          </div>
        </Section>

        <Section id="grid" title="격자와 크기">
          <p className={P}>
            위젯은 네 가지 크기 중 하나를 골라요. 한 칸은 가로로 늘어나고 높이는 <Code>196px</Code> 로 고정이라, 숫자와 차트가 세로로 어긋나지 않아요. 칸 사이는 16px이에요.
          </p>
          <SizeDiagram />
          <Snippet code={GRID} file="src/styles.css" />
        </Section>

        <Section id="use" title="위젯 쓰기">
          <p className={P}>
            위젯은 <Code>@/widgets</Code> 에서 가져와요. <Code>.shelf-grid</Code> 안의 <Code>.bento</Code> 에 넣으면 크기에 맞춰 알아서 자리를 잡아요.
          </p>
          <Snippet code={USE} file="src/dashboard.tsx" />
        </Section>

        <Section id="props" title="속성">
          <p className={P}>
            <Code>Widget</Code> 은 껍데기예요. 등장, 호버, 눌림, 빛을 맡고 안쪽은 자유롭게 채워요.
          </p>
          <PropTable rows={WIDGET_PROPS} />
          <h3 className="m-0 mb-1 mt-6 text-[14px] font-semibold text-heading">WidgetHeader</h3>
          <p className={P}>위젯 맨 위 줄이에요. 색 칩 아이콘과 이름을 한 줄로 놓아요.</p>
          <PropTable rows={HEADER_PROPS} />
          <h3 className="m-0 mb-1 mt-6 text-[14px] font-semibold text-heading">AnimatedNumber</h3>
          <p className={P}>바뀌는 숫자에는 모두 이걸 써요. 자릿수가 굴러가는 시간은 모션 다이얼이 정해요.</p>
          <PropTable rows={NUMBER_PROPS} />
        </Section>

        <Section id="write" title="위젯 만들기">
          <Step n={1} title="파일 만들기">
            <p className={P}>
              <Code>src/widgets/분류/이름.tsx</Code> 에 위젯 하나를 파일 하나로 써요. 색과 크기는 토큰만 읽어요.
            </p>
            <Snippet code={WRITE} file="src/widgets/finance/savings-goal.tsx" />
          </Step>
          <Step n={2} title="내보내고 등록하기">
            <p className={P}>
              <Code>src/widgets/index.ts</Code> 에서 내보내고, 카탈로그에 한 줄을 더하면 갤러리와 사이드 목록에 바로 나와요.
            </p>
            <Snippet code={REGISTER} file="src/catalog/index.ts" />
          </Step>
          <Step n={3} title="검사하기" last>
            <p className={P}>
              <Code>pnpm ds-lint src/widgets/finance/savings-goal.tsx</Code> 가 위반 없음으로 끝나면 끝나요.
            </p>
          </Step>
        </Section>

        <Section id="theme" title="다이얼과 테마">
          <p className={P}>다이얼 열두 값이 토큰 엔진으로 들어가고, 엔진이 모든 CSS 변수를 다시 만들어요. 값은 주소에 담겨서 링크로 그대로 공유돼요.</p>
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {DIALS.map(([k, v]) => (
              <li key={k} className="flex flex-wrap items-baseline gap-x-3 text-[14px] text-secondary">
                <Code>{k}</Code>
                <span>{v}</span>
              </li>
            ))}
          </ul>
          <p className={cn(P, "mt-4")}>
            코드에서는 <Code>useTokens()</Code> 로 읽고 바꿔요.
          </p>
          <Snippet code={THEME} file="src/ThemeToggle.tsx" />
        </Section>

        <Section id="tokens" title="색과 토큰">
          <p className={P}>토큰은 세 층으로 쌓여 있어요. 위로 갈수록 쓰임에 가까워요.</p>
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {LAYERS.map(([name, note, ex]) => (
              <li key={name} className="rounded-xl px-4 py-3 ring-1 ring-inset ring-line">
                <div className="text-[14px] font-semibold text-heading">{name}</div>
                <p className="m-0 mt-1 text-[14px] text-secondary">{note}</p>
                <div className="mt-1 font-mono text-[12px] text-tertiary">{ex}</div>
              </li>
            ))}
          </ul>
          <p className={cn(P, "mt-4")}>화면에서는 값을 적지 않고 변수 이름만 써요. 글자와 바탕의 대비가 4.5:1에 못 미치면 엔진이 글자 색을 자동으로 고쳐요.</p>
          <Snippet code={TOKEN_USE} file="src/screen.tsx" />
        </Section>

        <Section id="rules" title="규칙과 검사">
          <p className={P}>
            규칙의 원천은 <Code>rules/rules.ts</Code> 하나예요. 사람이 읽는 문서와 AI가 읽는 파일, 검사기가 모두 여기서 나와요. 규칙을 고치면 <Code>pnpm rules:build</Code> 로 다시 만들어요.
          </p>
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {HARNESS.rules.map((r) => (
              <li key={r.id} className="rounded-xl px-4 py-3 ring-1 ring-inset ring-line">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-[14px] font-semibold text-heading">{r.title}</span>
                  <span className="font-mono text-[12px] text-tertiary">{r.id}</span>
                </div>
                <p className="m-0 mt-1 text-[14px] text-secondary">{r.summary.replace(/`/g, "")}</p>
              </li>
            ))}
          </ul>
          <p className={cn(P, "mt-4")}>
            규칙을 잠깐 꺼야 할 때는 바로 앞 줄에 <Code>{"// ds-allow 규칙이름: 사유"}</Code> 를 적어요.
          </p>
        </Section>
      </article>
    </div>
  );
}
