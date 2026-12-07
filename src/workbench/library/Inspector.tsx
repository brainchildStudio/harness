import { useEffect, useId, useMemo, useState } from "react";
import { loadSource, type Entry } from "@/catalog";
import { resolveToken } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { aiPrompt } from "@/showcase/WidgetInspect";
import { highlight } from "@/showcase/CodeBlock";
import { useLang, useT, type T } from "../i18n";
import { entryLabel, entriesOf, entryOf, type Asset } from "./assets";
import { DialTab } from "./DialTab";
import { TabBar } from "./TabBar";
import { CheckIcon, CopyIcon } from "./icons";
import { RULES, snapOf, summary } from "./lint";

export type Tab = "dial" | "code" | "tokens" | "check";
const tabsOf = (t: T): { value: Tab; label: string }[] => [
  { value: "dial", label: t("다이얼", "Dials") },
  { value: "code", label: t("코드", "Code") },
  { value: "tokens", label: t("토큰", "Tokens") },
  { value: "check", label: t("검사", "Check") },
];

type Props = { asset: Asset; tab: Tab; onTab: (t: Tab) => void; onCopied: () => void; onPick: (a: Asset) => void };

/** 오른쪽 판: 탭 넷(다이얼 · 코드 · 토큰 · 검사). 탭은 22 높이의 각진 세그먼트예요 */
export function Inspector({ asset, tab, onTab, onCopied, onPick }: Props) {
  const t = useT();
  const id = useId();
  const entry = entryOf(asset);
  return (
    <>
      <TabBar label={t("속성", "Properties")} id={id} tabs={tabsOf(t)} value={tab} onChange={onTab} />
      <div className="wl-tabbody" role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-${tab}`}>
        {tab === "dial" ? <DialTab /> : tab === "code" ? <CodeTab entry={entry} onCopied={onCopied} /> : tab === "tokens" ? <TokensTab entry={entry} /> : <CheckTab asset={asset} entry={entry} onPick={onPick} />}
      </div>
    </>
  );
}

function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="wl-empty">
      <b>{title}</b>
      <p>{hint}</p>
    </div>
  );
}

function CopyBtn({ text, label, onCopied }: { text: string; label?: string; onCopied: () => void }) {
  const t = useT();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1400);
    return () => window.clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      className="wl-tool"
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => undefined);
        setDone(true);
        onCopied();
      }}
    >
      {done ? <CheckIcon /> : <CopyIcon />}
      {done ? t("복사됨", "Copied") : (label ?? t("복사", "Copy"))}
    </button>
  );
}

type View = "usage" | "source" | "prompt";
const usageOf = (name: string, file?: string) =>
  [`import { ${name} } from "@/widgets/${file ?? ""}";`, "", "export const Home = () => (", '  <main className="shelf-grid">', '    <div className="bento">', `      <${name} />`, "    </div>", "  </main>", ");"].join("\n");

/** 코드 탭: 설치 명령, 사용법, 소스, AI 프롬프트 */
function CodeTab({ entry, onCopied }: { entry: Entry | null; onCopied: () => void }) {
  const t = useT();
  const lang = useLang();
  const [view, setView] = useState<View>("usage");
  const [source, setSource] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!entry) return;
    let live = true;
    setSource(undefined);
    void loadSource(entry).then((t) => live && setSource(t));
    return () => {
      live = false;
    };
  }, [entry]);

  if (!entry) return <Empty title={t("코드를 볼 에셋이 없어요", "No asset to show code for")} hint={t("위젯이나 컴포넌트 한 점을 고르면 코드가 나와요", "Pick a widget or a component to see its code")} />;
  if (!entry.file) return <Empty title={t("소스 파일이 따로 없는 예시예요", "This example has no separate source file")} hint={t("이 컴포넌트가 읽는 토큰은 토큰 탭에서 봐요", "See the tokens this component reads in the Tokens tab")} />;

  const name = source?.match(/export function (\w+)/)?.[1] ?? "Widget";
  const code = view === "source" ? (source ?? "") : view === "prompt" ? aiPrompt(entry, snapOf(entry), name, lang === "en" ? { title: entryLabel("en", entry) } : undefined) : usageOf(name, entry.file);
  const path = view === "source" ? `src/widgets/${entry.file}.tsx` : view === "prompt" ? t("AI 에게 붙여 넣는 글", "Text to paste into AI") : "src/dashboard.tsx";
  const install = entry.domain ? `npx shadcn@latest add ${location.origin}/r/${entry.domain}-${entry.id}.json` : "";

  return (
    <div className="wl-code-tab">
      {install ? (
        <div className="wl-install">
          <div className="wl-line">
            <b>{t("내 프로젝트로 받기", "Add to my project")}</b>
            <CopyBtn text={install} onCopied={onCopied} />
          </div>
          <code>{install}</code>
        </div>
      ) : null}
      <div className="wl-line">
        <div className="wl-seg" role="radiogroup" aria-label={t("코드 보기", "Code view")}>
          {(["usage", "source", "prompt"] as const).map((v) => (
            <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)}>
              {v === "usage" ? t("사용법", "Usage") : v === "source" ? t("소스", "Source") : t("프롬프트", "Prompt")}
            </button>
          ))}
        </div>
        <span className="wl-sp" />
        <CopyBtn text={code} onCopied={onCopied} />
      </div>
      <div className="wl-path">{path}</div>
      {view === "source" && source === undefined ? (
        <p className="wl-muted">{t("소스를 불러오고 있어요", "Loading the source")}</p>
      ) : (
        <pre className="wl-code" tabIndex={0} aria-label={path}>
          {code.replace(/\n$/, "").split("\n").map((text, n) => (
            <div key={n} className="wl-code-l">
              {view === "prompt" ? null : <span className="wl-code-n">{n + 1}</span>}
              <span>{view === "prompt" ? text || " " : highlight(text)}</span>
            </div>
          ))}
        </pre>
      )}
    </div>
  );
}

const isColor = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

/** 토큰 탭: 고른 에셋이 쓰는 토큰을 컴포넌트 → 시맨틱 → 원시 순서로 풀어서 보여 줘요 */
function TokensTab({ entry }: { entry: Entry | null }) {
  const t = useT();
  const { tokens } = useTokens();
  if (!entry)
    return (
      <div className="wl-pad">
        <div className="wl-line">
          <b>{t("대비 자동 보정", "Auto contrast fixes")}</b>
          <span className="wl-n tabular">{t(`${tokens.fixes.length}건`, `${tokens.fixes.length}`)}</span>
        </div>
        {tokens.fixes.length === 0 ? (
          <p className="wl-muted">{t("지금 다이얼 값은 보정할 곳이 없어요. 에셋 한 점을 고르면 그 에셋이 쓰는 토큰을 풀어 보여 줘요.", "The current dials need no fixes. Pick an asset to see the tokens it uses.")}</p>
        ) : (
          <ul className="wl-list-plain">
            {tokens.fixes.map((f) => (
              <li key={f.token} className="wl-tok">
                <i className="wl-sq" style={{ background: f.to }} aria-hidden />
                <div>
                  <div className="wl-tok-n">{f.token}</div>
                  <div className="wl-tok-v">
                    {f.from} → {f.to}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  return (
    <div className="wl-pad">
      <div className="wl-line">
        <b>{t("쓰는 토큰", "Tokens used")}</b>
        <span className="wl-n tabular">{t(`${entry.tokens.length}개`, `${entry.tokens.length}`)}</span>
      </div>
      <ul className="wl-list-plain">
        {entry.tokens.map((name) => {
          const chain = resolveToken(name, tokens);
          if (!chain) return null;
          return (
            <li key={name} className="wl-tok">
              {isColor(chain.value) ? <i className="wl-sq" style={{ background: chain.value }} aria-hidden /> : <i className="wl-sq wl-sq-none" aria-hidden />}
              <div>
                <div className="wl-tok-n">{chain.links.map((l) => l.name).join(" → ")}</div>
                <div className="wl-tok-v">{chain.value}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 검사 탭: 점수, 규칙별 통과 여부, 위반과 고치는 법. 묶음이면 에셋별 위반 수 목록 */
function CheckTab({ asset, entry, onPick }: { asset: Asset; entry: Entry | null; onPick: (a: Asset) => void }) {
  const t = useT();
  const lang = useLang();
  const entries = useMemo(() => (asset.kind === "widgets" ? entriesOf(asset) : []), [asset]);
  if (asset.kind === "icons" || asset.kind === "tokens" || (asset.kind === "components" && !entry)) return <Empty title={t("검사 기록이 없어요", "No check record")} hint={t("위젯 한 점을 고르면 규칙 12개의 통과 여부를 보여 줘요", "Pick a widget to see which of the 12 rules it passes")} />;
  if (!entry) {
    const sum = summary(entries);
    return (
      <div className="wl-pad">
        <div className="wl-line">
          <b>{t("위반", "Violations")}</b>
          <span className="wl-n tabular">{sum ? t(`평균 ${sum.score}점 · ${sum.issues}건`, `Avg ${sum.score} · ${sum.issues} issues`) : "-"}</span>
        </div>
        <ul className="wl-list-plain">
          {entries.map((e) => {
            const s = snapOf(e);
            return (
              <li key={e.id}>
                <button type="button" className="wl-row" onClick={() => onPick({ kind: "widgets", group: e.domain, id: e.id })}>
                  <span className="wl-row-t">{entryLabel(lang, e)}</span>
                  <span className="wl-n tabular">{s ? (s.violations.length ? t(`위반 ${s.violations.length}건`, `${s.violations.length} violations`) : t("통과", "Pass")) : "-"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  const snap = snapOf(entry);
  if (!entry.file || !snap) return <Empty title={t("검사 기록이 없어요", "No check record")} hint={t("공용 컴포넌트 예시는 위젯 검사 대상이 아니에요", "Shared component examples are not checked like widgets")} />;
  const groups = [...new Set(RULES.map((r) => r.group))];
  const groupEn = (g: string) => RULES.find((r) => r.group === g)?.groupEn ?? g;
  const failed = new Set(snap.violations.map((v) => v.rule)).size;
  return (
    <div className="wl-pad">
      <div className="wl-score">
        <b className="tabular">{snap.score}</b>
        <span>{t("점", "pts")}</span>
        <p className="tabular">
          {t(`규칙 ${RULES.length}개 중 ${RULES.length - failed}개 통과, ${failed}개 위반이에요`, `${RULES.length - failed} of ${RULES.length} rules pass, ${failed} fail`)}
        </p>
      </div>
      {groups.map((g) => (
        <section key={g} aria-label={t(g, groupEn(g))} className="wl-rg">
          <h3>{t(g, groupEn(g))}</h3>
          <ul className="wl-list-plain">
            {RULES.filter((r) => r.group === g).map((r) => {
              const vs = snap.violations.filter((v) => v.rule === r.id);
              return (
                <li key={r.id} className="wl-rule" data-bad={vs.length > 0}>
                  <div className="wl-rule-h">
                    <i className="wl-mark" aria-hidden />
                    <span>{t(r.title, r.titleEn)}</span>
                    <span className="wl-n tabular">{vs.length ? t(`위반 ${vs.length}건`, `${vs.length} violations`) : t("통과", "Pass")}</span>
                  </div>
                  <div className="wl-rule-id">{r.id}</div>
                  {vs.map((v, i) => (
                    <div key={i} className="wl-viol">
                      <div>
                        <b>{t(`${v.line}줄`, `L${v.line}`)}</b> {t(v.message, v.messageEn)}
                      </div>
                      <div className="wl-muted">{t("고치는 법", "How to fix")}: {t(v.how, v.howEn)}</div>
                      {r.fix === "auto" ? <div className="wl-auto">{t("자동 수정 가능", "Auto-fixable")}</div> : null}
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

