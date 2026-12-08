import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { APP_DIALS } from "@/tokens/engine";
import { Bench } from "../Bench";
import { StagePanel } from "../library/StagePanel";
import { TabBar } from "../library/TabBar";
import { useT } from "../i18n";
import type { Lane } from "../routes";
import "../library/library.css";
import "./check.css";
import { CodePane, EditorPane, ResultHead } from "./CenterPanes";
import { DetailPane, RulesPane } from "./RightPanes";
import { ListPane } from "./ListPane";
import { check, exampleOf, EXAMPLES, fix, mark, PASTED_NAME, type Cfg, type Core, type Example } from "./engine";

const STORE = "harness.check.text";
const first = () => {
  try {
    return localStorage.getItem(STORE) ?? "";
  } catch {
    return "";
  }
};

type Step = { n: number; score: number };
type RTab = "detail" | "rules";
type CTab = "screen" | "code";

/** 규칙으로 검사 작업대. 붙여 넣기 > 검사 > 고치기 */
export function CheckBench({ lane }: { lane: Lane }) {
  const t = useT();
  const RTABS: { value: RTab; label: string }[] = [
    { value: "detail", label: t("위반 설명", "Violation") },
    { value: "rules", label: t("규칙 12", "12 rules") },
  ];
  const CTABS: { value: CTab; label: string }[] = [
    { value: "screen", label: t("화면", "Screen") },
    { value: "code", label: t("코드", "Code") },
  ];
  const rid = useId();
  const [core, setCore] = useState<Core | null>(null);
  const [text, setText] = useState(first);
  const [checkedText, setChecked] = useState<string | null>(null);
  const [mode, setMode] = useState<"edit" | "result">("edit");
  const [cfg, setCfg] = useState<Cfg>({ tone: "haeyo", off: [] });
  const [sel, setSel] = useState(0);
  const [rtab, setRtab] = useState<RTab>("rules");
  const [ctab, setCtab] = useState<CTab>("code");
  const [trail, setTrail] = useState<Step[]>([]);
  const [prev, setPrev] = useState<string | null>(null);
  const [jump, setJump] = useState({ pane: 0, n: 0 });

  // 검사기는 한 번만 불러와요. oxc-parser 의 wasm 이 커서 입구와 다른 길에는 싣지 않아요
  useEffect(() => {
    let live = true;
    void import("../../../tools/ds-lint/browser.ts").then((m) => live && setCore(m as unknown as Core));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORE, text);
    } catch {
      /* 저장소가 막혀 있어도 작업은 이어져요 */
    }
  }, [text]);

  const report = useMemo(() => (core && checkedText !== null ? check(core, checkedText, cfg) : null), [core, checkedText, cfg]);
  const marked = useMemo(() => (report ? mark(report.text, report.violations, report.file.endsWith(".tsx")) : null), [report]);
  const example = report ? exampleOf(report.text) : null;
  const fresh = report !== null && checkedText === text;
  const id = marked && marked.items.length > 0 ? Math.min(sel, marked.items.length - 1) : -1;
  const item = marked && id >= 0 ? marked.items[id] : null;

  const runCheck = useCallback(() => {
    if (!core || !text.trim()) return;
    const r = check(core, text, cfg);
    setChecked(text);
    setMode("result");
    setSel(0);
    setRtab("detail");
    setCtab(exampleOf(text) ? "screen" : "code");
    setTrail([{ n: r.violations.length, score: r.score }]);
    setPrev(null);
    setJump((j) => ({ pane: 0, n: j.n + 1 }));
  }, [core, text, cfg]);

  const autoFix = useCallback(() => {
    if (!core || !report || !fresh) return;
    const f = fix(core, report.text, cfg);
    if (f.text === report.text) return;
    const r = check(core, f.text, cfg);
    setPrev(report.text);
    setText(f.text);
    setChecked(f.text);
    setSel(0);
    setCtab(exampleOf(f.text) ? "screen" : "code");
    setTrail((t) => [...t, { n: r.violations.length, score: r.score }]);
  }, [core, report, fresh, cfg]);

  const undoFix = () => {
    if (prev === null || !core) return;
    setText(prev);
    setChecked(prev);
    setPrev(null);
    setSel(0);
    setCtab(exampleOf(prev) ? "screen" : "code");
    setTrail((t) => t.slice(0, -1));
  };

  const openExample = (k: Example) => {
    setText(EXAMPLES[k].text);
    setPrev(null);
    if (k === "final" && core) {
      const r = check(core, EXAMPLES.final.text, cfg);
      setChecked(EXAMPLES.final.text);
      setMode("result");
      setCtab("screen");
      setSel(0);
      setRtab("detail");
      setTrail((t) => (checkedText !== null ? [...t, { n: r.violations.length, score: r.score }] : [{ n: r.violations.length, score: r.score }]));
    } else {
      setChecked(null);
      setMode("edit");
      setTrail([]);
      setRtab("rules");
    }
  };

  const select = (i: number, toDetail = false) => {
    setSel(i);
    setRtab("detail");
    if (toDetail) setJump((j) => ({ pane: 2, n: j.n + 1 }));
  };
  const pickPin = useCallback(
    (n: number) => {
      const p = marked?.pins.find((x) => x.n === n);
      if (p) {
        setSel(p.ids[0]);
        setRtab("detail");
      }
    },
    [marked],
  );

  const stats: [string, string][] = trail.length
    ? [
        [t("점수", "Score"), trail.map((x) => x.score).join(" → ")],
        [t("이슈", "Issues"), trail.map((x) => x.n).join(" → ")],
      ]
    : [[t("점수", "Score"), "-"], [t("이슈", "Issues"), "-"]];
  const step = prev !== null || (example === "final" && trail.length > 1) ? 2 : fresh ? 1 : 0;

  const canFix = fresh && report !== null && report.fixable > 0;
  const action = fresh
    ? { label: t("자동 수정", "Auto fix"), onClick: canFix ? autoFix : undefined, title: canFix ? undefined : report && report.violations.length === 0 ? t("고칠 위반이 없어요", "No violations to fix") : t("남은 위반은 직접 고쳐야 해요", "The rest need a manual fix") }
    : { label: t("검사", "Check"), onClick: core && text.trim() ? runCheck : undefined, title: !core ? t("검사기를 불러오고 있어요", "Loading the checker") : !text.trim() ? t("코드를 먼저 붙여 넣어요", "Paste some code first") : undefined };

  const stale = report !== null && !fresh;
  const lines = text.length === 0 ? 0 : text.split("\n").length;
  const name = exampleOf(text) ? EXAMPLES[exampleOf(text)!].name : t(PASTED_NAME, "Pasted code");

  const status = (
    <>
      <span className="wb-it">
        <i className="wb-dot wl-ok" />
        {t("저장됨", "Saved")}
      </span>
      <span className="wb-it wb-sep">{name}</span>
      <span className="wb-it wb-sep">{report ? t(`위반 ${report.violations.length}건${stale ? " (이전 검사)" : ""}`, `${report.violations.length} violations${stale ? " (previous check)" : ""}`) : t("검사 전", "Not checked")}</span>
      <span className="wb-it wb-sep">{t(`자동 수정 가능 ${report ? report.fixable : 0}건`, `${report ? report.fixable : 0} auto-fixable`)}</span>
    </>
  );

  const screen = example && mode === "result";
  const showResult = mode === "result" && report !== null && fresh;
  const checkPayload = useMemo(
    () => (example && marked ? { which: example, pins: marked.pins.filter((p) => p.el >= 0).map((p) => ({ n: p.n, el: p.el, severity: p.severity })), active: item ? item.n : null } : undefined),
    [example, marked, item],
  );

  const center = showResult ? (
    <>
      <div className="ck-fill" hidden={ctab !== "screen" || !screen}>
        <StagePanel
          fixed="check"
          noTheme
          dials={APP_DIALS}
          onTheme={() => undefined}
          onSelect={() => undefined}
          check={checkPayload}
          onPin={pickPin}
          head={<ResultHead rid={`${rid}-s`} tabs={CTABS} tab={ctab} onTab={setCtab} screenOk={!!screen} onEdit={() => setMode("edit")} onFinal={() => openExample("final")} finalOpen={example === "final"} />}
        />
      </div>
      {ctab === "code" || !screen ? (
        <div className="ck-fill">
          <ResultHead rid={`${rid}-c`} tabs={CTABS} tab="code" onTab={setCtab} screenOk={!!screen} onEdit={() => setMode("edit")} onFinal={() => openExample("final")} finalOpen={example === "final"} />
          {report && marked ? <CodePane report={report} marked={marked} sel={id} onSel={(i) => select(i)} /> : null}
        </div>
      ) : null}
    </>
  ) : (
    <EditorPane text={text} onText={setText} name={name} lines={lines} onExample={() => openExample("before")} onFinal={() => openExample("final")} onClear={() => setText("")} onBack={report ? () => setMode("result") : undefined} stale={stale} />
  );

  const right = (
    <>
      <TabBar label={t("규칙과 고치는 법", "Rule and fix")} id={rid} tabs={RTABS} value={rtab} onChange={setRtab} />
      <div className="wl-tabbody ck-right" role="tabpanel" id={`${rid}-p`} aria-labelledby={`${rid}-${rtab}`}>
        {rtab === "detail" ? (
          <DetailPane report={report} marked={marked} item={item} stale={stale} trail={trail} canUndo={prev !== null} onUndo={undoFix} onPick={(i) => select(i)} fix={action.onClick && fresh ? autoFix : undefined} />
        ) : (
          <RulesPane cfg={cfg} onCfg={setCfg} report={report} />
        )}
      </div>
    </>
  );

  return (
    <Bench
      lane={lane}
      step={step}
      stats={stats}
      action={action}
      jump={jump}
      status={status}
      panes={[<ListPane key="l" report={report} marked={marked} sel={id} stale={stale} onSel={(i) => select(i, true)} />, <div key="c" className="ck-center">{center}</div>, <div key="r" className="ck-center">{right}</div>]}
    />
  );
}
