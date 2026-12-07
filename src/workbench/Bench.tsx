import { useState } from "react";
import { ChevronLeft, EmptyMark } from "./icons";
import { linkClick } from "./router";
import { ENTRY_HREF, type Lane } from "./routes";

/** 작업대 쉘: 머리줄 40, 3단 판, 상태줄 26. 이번 단계는 판 안이 비어 있어요 */
export function Bench({ lane }: { lane: Lane }) {
  const [pane, setPane] = useState(0);
  const [step] = useState(0);
  return (
    <div className="wb wb-bench" data-pane={pane}>
      <header className="wb-head">
        <a className="wb-logo" href={ENTRY_HREF} onClick={linkClick} aria-label="입구로 돌아가기">
          <img src="/brand/harness-icon.webp" alt="" width={22} height={22} />
        </a>
        <a className="wb-btn is-ghost wb-lane" href={ENTRY_HREF} onClick={linkClick} title="입구로 돌아가기">
          <ChevronLeft />
          <span>{lane.title}</span>
        </a>
        <ol className="wb-steps" aria-label="진행 단계">
          {lane.steps.map((s, i) => (
            <li key={s} className={i === step ? "is-now" : undefined} aria-current={i === step ? "step" : undefined}>
              <i>{i + 1}</i>
              {s}
            </li>
          ))}
        </ol>
        <span className="wb-sp" />
        <div className="wb-stats">
          {lane.stats.map(([k, v]) => (
            <span className="wb-chip" key={k}>
              {k} <b>{v}</b>
            </span>
          ))}
        </div>
        <button type="button" className="wb-btn is-primary" disabled title="다음 단계에서 연결해요">
          {lane.action}
        </button>
      </header>

      <main className="wb-main">
        {lane.panes.map((p, i) => (
          <section key={p.title} className="wb-panel" data-on={i === pane} aria-label={p.title}>
            <h2 className="wb-ph">{p.title}</h2>
            <div className="wb-pb">
              <div className="wb-well">
                <div className="wb-empty">
                  <EmptyMark />
                  <b>{p.empty}</b>
                  <p>{p.hint}</p>
                </div>
              </div>
            </div>
          </section>
        ))}
      </main>

      <nav className="wb-dock" aria-label="판 전환">
        {lane.panes.map((p, i) => (
          <button key={p.title} type="button" className={i === pane ? "is-on" : undefined} aria-pressed={i === pane} onClick={() => setPane(i)}>
            {p.title}
          </button>
        ))}
      </nav>

      <footer className="wb-status">
        <span className="wb-it">
          <i className="wb-dot" />
          저장할 내용 없음
        </span>
        <span className="wb-it wb-sep">{lane.title}</span>
        <span className="wb-lang" role="group" aria-label="언어">
          <button type="button" className="is-on" aria-pressed="true">
            KO
          </button>
          <button type="button" aria-pressed="false" disabled title="영문은 나중에 열어요">
            EN
          </button>
        </span>
      </footer>
    </div>
  );
}
