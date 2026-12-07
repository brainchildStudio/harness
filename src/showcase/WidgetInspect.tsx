// 위젯 패널의 「규칙」「AI」 탭. 검사 결과는 pnpm widgets:snapshot 이 빌드 전에 만든 스냅숏에서 읽어요
import { CheckmarkCircle16Filled, DismissCircle16Filled, Warning16Filled } from "@fluentui/react-icons";
import type { Entry } from "@/catalog";
import { CopyButton } from "./CodeBlock";
import { WIDGET_LINT } from "./widget-lint.generated";

type Snap = { path: string; score: number; errors: number; warnings: number; ui: readonly string[]; motion: readonly string[]; violations: readonly { line: number; rule: string; severity: string; message: string; how: string; fixable: boolean }[] };
const snapOf = (entry: Entry) => (WIDGET_LINT.widgets as Record<string, Snap>)[entry.id] as Snap | undefined;

const emptyText = (
  <p className="m-0 p-4 text-[14px] text-[var(--text-subtle)]">
    검사 기록 없음, <code className="font-mono text-[12px]">pnpm widgets:snapshot</code> 을 돌려요
  </p>
);

export function RulesTab({ entry }: { entry: Entry }) {
  const snap = snapOf(entry);
  if (!snap) return emptyText;
  const groups = [...new Set(WIDGET_LINT.rules.map((r) => r.group))];
  const failed = new Set(snap.violations.map((v) => v.rule)).size;
  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-4">
        <div className="flex items-baseline gap-1">
          <span className="tabular text-[28px] font-bold text-heading">{snap.score}</span>
          <span className="text-[14px] text-[var(--text-subtle)]">점</span>
        </div>
        <p className="tabular m-0 text-[14px] text-[var(--text-muted)]">
          규칙 {WIDGET_LINT.rules.length}개 중 {WIDGET_LINT.rules.length - failed}개 통과, {failed}개 위반이에요
        </p>
      </div>
      {groups.map((g) => (
        <section key={g} aria-label={g} className="flex flex-col gap-2">
          <h4 className="m-0 text-[12px] font-semibold text-[var(--text-subtle)]">{g}</h4>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {WIDGET_LINT.rules
              .filter((r) => r.group === g)
              .map((r) => {
                const vs = snap.violations.filter((v) => v.rule === r.id);
                return (
                  <li key={r.id} className="rounded-[var(--radius-2)] px-3 py-2 ring-1 ring-inset ring-line">
                    <div className="flex items-center gap-2">
                      {vs.length ? <DismissCircle16Filled style={{ color: "var(--status-negative)" }} className="shrink-0" /> : <CheckmarkCircle16Filled style={{ color: "var(--status-positive)" }} className="shrink-0" />}
                      <span className="min-w-0 flex-1 text-[14px] text-[var(--text-default)]">{r.title}</span>
                      <span className="text-[12px] text-[var(--text-subtle)]">{vs.length ? `위반 ${vs.length}건` : "통과"}</span>
                    </div>
                    <div className="ml-6 font-mono text-[12px] text-[var(--text-subtle)]">{r.id}</div>
                    {vs.map((v, i) => (
                      <div key={i} className="ml-6 mt-2 flex flex-col gap-1 border-l-2 border-line pl-3 text-[12px]">
                        <div className="text-[var(--text-default)]">
                          <span className="tabular font-mono text-[var(--accent-text)]">{v.line}줄</span> {v.message}
                        </div>
                        <div className="text-[var(--text-muted)]">고치는 법: {v.how}</div>
                        {r.fix === "auto" ? (
                          <span className="inline-flex items-center gap-1 text-[var(--status-positive)]">
                            <Warning16Filled aria-hidden /> 자동 수정 가능
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** AI 에게 이 위젯을 만들게 하거나 고치게 할 때 그대로 붙여 넣는 글 */
/** en 을 주면 영문판. 항목 설명은 한국어뿐이라 영문판에서는 빼요 */
export function aiPrompt(entry: Entry, snap: Snap | undefined, name: string, en?: { title: string }) {
  const comps = snap ? [...snap.ui, ...snap.motion] : [];
  if (en) {
    return `Build or fix the ${en.title} widget (${name}) in src/widgets.
File: ${snap?.path ?? "src/widgets/..."}
Size: ${entry.size}

Requirements
- Build the screen only from @/ui components and tokens. Do not write color, font size or spacing values directly in code.
${comps.length ? `- Components used: ${comps.join(", ")}\n` : ""}- Tokens used: ${entry.tokens.join(", ")}
- Rules to follow: ${WIDGET_LINT.rules.map((r) => r.id).join(", ")}
- Screen copy: buttons and labels as nouns, descriptions in the polite haeyo style. No em dashes.

Before you finish, run \`pnpm ds-lint ${snap?.path ?? "<file>"}\` and confirm 0 violations.`;
  }
  return `src/widgets 에 있는 ${entry.title} 위젯(${name})을 만들거나 고쳐 줘.
파일: ${snap?.path ?? "src/widgets/..."}
크기: ${entry.size}

요구
- ${entry.description}
- 화면은 @/ui 컴포넌트와 토큰으로만 만들어. 색, 글자 크기, 간격 값을 코드에 직접 적지 마.
${comps.length ? `- 쓰는 컴포넌트: ${comps.join(", ")}\n` : ""}- 쓰는 토큰: ${entry.tokens.join(", ")}
- 지켜야 할 규칙: ${WIDGET_LINT.rules.map((r) => r.id).join(", ")}
- 화면 문구는 버튼과 라벨은 명사형, 설명은 해요체로 써. em-dash 는 쓰지 마.

끝내기 전에 \`pnpm ds-lint ${snap?.path ?? "<파일>"}\` 를 돌려서 위반 0건을 확인해 줘.`;
}

const STEPS = [
  ["list_rules", "지켜야 할 규칙 목록을 받아요"],
  ["get_component", "쓸 컴포넌트의 속성과 토큰을 물어요"],
  ["lint_code", "만든 코드를 검사해요"],
  ["suggest_fix", "위반을 자동으로 고친 코드를 받아요"],
] as const;

export function AiTab({ entry, name }: { entry: Entry; name: string }) {
  const snap = snapOf(entry);
  const prompt = aiPrompt(entry, snap, name);
  const comps = snap ? [...snap.ui, ...snap.motion] : [];
  const chip = "rounded-[var(--radius-2)] px-2 py-1 font-mono text-[12px] text-[var(--text-default)] ring-1 ring-inset ring-line";
  return (
    <div className="flex flex-col gap-4 p-4">
      <section aria-label="쓰는 컴포넌트와 토큰" className="flex flex-col gap-2">
        <h4 className="m-0 text-[12px] font-semibold text-[var(--text-subtle)]">쓰는 컴포넌트</h4>
        {comps.length ? (
          <div className="flex flex-wrap gap-2">
            {comps.map((c) => (
              <span key={c} className={chip}>{c}</span>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[14px] text-[var(--text-subtle)]">{snap ? "가져오는 컴포넌트가 없어요" : emptyText}</p>
        )}
        <h4 className="m-0 mt-2 text-[12px] font-semibold text-[var(--text-subtle)]">쓰는 토큰</h4>
        <div className="flex flex-wrap gap-2">
          {entry.tokens.map((t) => (
            <span key={t} className={chip}>{t}</span>
          ))}
        </div>
      </section>
      <section aria-label="지킬 규칙" className="flex flex-col gap-2">
        <h4 className="m-0 text-[12px] font-semibold text-[var(--text-subtle)]">지킬 규칙</h4>
        <div className="flex flex-wrap gap-2">
          {WIDGET_LINT.rules.map((r) => (
            <span key={r.id} className={chip}>{r.id}</span>
          ))}
        </div>
      </section>
      <section aria-label="프롬프트" className="flex flex-col gap-2">
        <div className="flex items-center">
          <h4 className="m-0 flex-1 text-[12px] font-semibold text-[var(--text-subtle)]">프롬프트</h4>
          <CopyButton text={prompt} />
        </div>
        <pre className="m-0 max-h-[30vh] overflow-auto whitespace-pre-wrap rounded-[var(--radius-2)] p-3 font-mono text-[12px] leading-[1.7] text-[var(--text-default)] ring-1 ring-inset ring-line">{prompt}</pre>
      </section>
      <section aria-label="MCP 도구" className="flex flex-col gap-2">
        <h4 className="m-0 text-[12px] font-semibold text-[var(--text-subtle)]">MCP 서버 ds 를 붙였을 때</h4>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {STEPS.map(([tool, note], i) => (
            <li key={tool} className="flex items-center gap-3 text-[14px] text-[var(--text-muted)]">
              <span className="tabular grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-[12px] text-[var(--accent-text)]">{i + 1}</span>
              <span className="font-mono text-[12px] text-[var(--text-default)]">{tool}</span>
              <span className="min-w-0 flex-1">{note}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
