import { useEffect, useRef, type ReactNode } from "react";
import { highlight } from "@/showcase/CodeBlock";
import { TabBar } from "../library/TabBar";
import { spanOf, type Marked, type Report } from "./engine";

type Tabs = { value: "screen" | "code"; label: string }[];

/** 결과 보기의 판 머리: 화면 · 코드 탭과 아래 도구줄 */
export function ResultHead({ rid, tabs, tab, onTab, screenOk, onEdit, onFinal, finalOpen }: { rid: string; tabs: Tabs; tab: "screen" | "code"; onTab: (t: "screen" | "code") => void; screenOk: boolean; onEdit: () => void; onFinal: () => void; finalOpen: boolean }) {
  return (
    <>
      <TabBar label="검사한 코드" id={rid} tabs={screenOk ? tabs : tabs.filter((t) => t.value === "code")} value={tab} onChange={onTab} />
      <div className="ck-bar">
        <button type="button" className="wl-tool" onClick={onEdit}>
          코드 편집
        </button>
        <button type="button" className="wl-tool" onClick={onFinal} disabled={finalOpen}>
          손질 뒤 예시
        </button>
        {screenOk ? null : <span className="wl-muted">화면은 예시 코드에서만 그려요</span>}
      </div>
    </>
  );
}

type EditorProps = { text: string; onText: (t: string) => void; name: string; lines: number; onExample: () => void; onFinal: () => void; onClear: () => void; onBack?: () => void; stale: boolean };

/** 첫 상태: 큰 코드 입력칸. 줄 번호 칸은 입력칸을 따라 굴러요 */
export function EditorPane({ text, onText, name, lines, onExample, onFinal, onClear, onBack, stale }: EditorProps) {
  const gutter = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const sync = () => {
    if (gutter.current && area.current) gutter.current.scrollTop = area.current.scrollTop;
  };
  useEffect(sync, [text]);
  const count = Math.max(1, lines);
  return (
    <>
      <h2 className="wb-ph">
        붙여 넣기
        <span className="wl-ph-sub">
          <b>{name}</b>
          {lines > 0 ? <i>{lines}줄</i> : null}
        </span>
      </h2>
      <div className="ck-bar">
        <button type="button" className="wl-tool" onClick={onExample}>
          예시 열기
        </button>
        <button type="button" className="wl-tool" onClick={onFinal}>
          손질 뒤 예시
        </button>
        <button type="button" className="wl-tool" onClick={onClear} disabled={!text}>
          비우기
        </button>
        {onBack ? (
          <button type="button" className="wl-tool" onClick={onBack} disabled={stale}>
            검사 결과 보기
          </button>
        ) : null}
        <span className="wl-sp" />
        <span className="wl-muted">tsx, html</span>
      </div>
      <div className="wb-pb">
        <div className="wb-well ck-editor">
          <div className="ck-gutter" ref={gutter} aria-hidden>
            {Array.from({ length: count }, (_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <textarea ref={area} className="ck-input" value={text} onChange={(e) => onText(e.target.value)} onScroll={sync} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label="검사할 코드" placeholder={"여기에 tsx 나 html 코드를 붙여 넣어요\n예시 열기로 규칙을 일부러 어긴 송금 확인 화면을 불러올 수도 있어요"} />
        </div>
      </div>
    </>
  );
}

/** 코드 탭: 위반 줄에 밑줄과 번호 */
export function CodePane({ report, marked, sel, onSel }: { report: Report; marked: Marked; sel: number; onSel: (i: number) => void }) {
  const lines = report.text.replace(/\n$/, "").split("\n");
  const root = useRef<HTMLPreElement>(null);
  const byLine = new Map<number, typeof marked.items>();
  for (const x of marked.items) byLine.set(x.v.line, [...(byLine.get(x.v.line) ?? []), x]);
  const selLine = sel >= 0 ? marked.items[sel]?.v.line : undefined;
  useEffect(() => {
    if (selLine === undefined) return;
    root.current?.querySelector<HTMLElement>(`[data-ln="${selLine}"]`)?.scrollIntoView({ block: "nearest" });
  }, [selLine]);
  return (
    <div className="wb-pb ck-code-pb">
      <pre className="wl-code ck-code" ref={root} tabIndex={0} aria-label="검사한 코드">
        {lines.map((text, i) => {
          const ln = i + 1;
          const hits = byLine.get(ln) ?? [];
          const spans = hits.map((h) => ({ h, r: spanOf(text, h.v) })).sort((a, b) => a.r[0] - b.r[0]);
          const parts: ReactNode[] = [];
          let at = 0;
          for (const { h, r } of spans) {
            if (r[0] < at) continue;
            if (r[0] > at) parts.push(<span key={`p${at}`}>{highlight(text.slice(at, r[0]))}</span>);
            parts.push(
              <span key={`u${r[0]}`} className="ck-u" data-sev={h.v.severity} data-on={h.id === sel}>
                {highlight(text.slice(r[0], r[1])) || " "}
              </span>,
            );
            at = r[1];
          }
          parts.push(<span key="rest">{highlight(text.slice(at)) || " "}</span>);
          return (
            <div key={ln} className="wl-code-l ck-line" data-ln={ln} data-bad={hits.length > 0} data-on={selLine === ln}>
              <span className="wl-code-n">{ln}</span>
              <span className="ck-src">{parts}</span>
              <span className="ck-marks">
                {hits.map((h) => (
                  <button key={h.id} type="button" className="ck-n" data-sev={h.v.severity} data-on={h.id === sel} onClick={() => onSel(h.id)} aria-label={`${h.n}번 위반, ${ln}줄`}>
                    {h.n}
                  </button>
                ))}
              </span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
