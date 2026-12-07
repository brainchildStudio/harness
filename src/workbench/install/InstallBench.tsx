import { Fragment, useEffect, useState, type ReactNode } from "react";
import { RULES } from "../../../rules/rules.ts";
import { Bench } from "../Bench";
import { CheckIcon, CopyIcon } from "../library/icons";
import { TabBar } from "../library/TabBar";
import { linkClick } from "../router";
import { laneHref, type Lane } from "../routes";
import { DOCS_URL, STARTER_FILES, STARTER_ZIP, STEPS, fmtSize } from "./steps";
import "../library/library.css";
import "./install.css";

const KEY = "harness.install.done";
type Tab = "files" | "rules";
const TABS: { value: Tab; label: string }[] = [
  { value: "files", label: "깔리는 것" },
  { value: "rules", label: `규칙 ${RULES.length}` },
];

function loadDone(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && STEPS.some((s) => s.id === x)) : [];
  } catch {
    return [];
  }
}

const plain = (s: string) => s.replace(/`/g, "");

/** `백틱` 으로 감싼 곳을 코드 글자로 */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((t, i) => (i % 2 ? <code key={i}>{t}</code> : <Fragment key={i}>{t}</Fragment>))}
    </>
  );
}

function downloadStarter() {
  const a = document.createElement("a");
  a.href = STARTER_ZIP;
  a.download = "harness-starter.zip";
  a.click();
}

/** 내 프로젝트에 설치 작업대. 단계마다 명령을 크게 보여 주고, 끝낸 단계는 브라우저에 남겨요 */
export function InstallBench({ lane }: { lane: Lane }) {
  const [now, setNow] = useState(0);
  const [done, setDone] = useState<string[]>(loadDone);
  const [tab, setTab] = useState<Tab>("files");
  const [jump, setJump] = useState({ pane: 1, n: 0 });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {
      /* 저장이 막힌 브라우저면 이번 방문 동안만 기억해요 */
    }
  }, [done]);

  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const pick = (i: number) => {
    setNow(i);
    setJump((j) => ({ pane: 1, n: j.n + 1 }));
  };
  const step = now === 0 ? 0 : now < 3 ? 1 : 2;

  const status = (
    <>
      <span className="wb-it">
        <i className="wb-dot wl-ok" />
        저장됨
      </span>
      <span className="wb-it wb-sep tabular">
        완료 {done.length}/{STEPS.length}
      </span>
    </>
  );

  return (
    <Bench
      lane={lane}
      step={step}
      stats={[["완료", `${done.length}/${STEPS.length}`]]}
      action={{ label: "스타터 받기", onClick: downloadStarter, title: "harness-starter.zip 내려받기" }}
      jump={jump}
      status={status}
      panes={[
        <StepList key="l" now={now} done={done} onPick={pick} onToggle={toggle} />,
        <StepDetail key="c" now={now} done={done.includes(STEPS[now].id)} onToggle={() => toggle(STEPS[now].id)} onNext={() => pick(Math.min(STEPS.length - 1, now + 1))} />,
        <Right key="r" tab={tab} onTab={setTab} />,
      ]}
    />
  );
}

function StepList({ now, done, onPick, onToggle }: { now: number; done: string[]; onPick: (i: number) => void; onToggle: (id: string) => void }) {
  return (
    <>
      <h2 className="wb-ph">
        단계
        <span className="wl-ph-n tabular">
          {done.length}/{STEPS.length}
        </span>
      </h2>
      <div className="wb-pb">
        <ol className="in-steps">
          {STEPS.map((s, i) => {
            const ok = done.includes(s.id);
            return (
              <li key={s.id} className="in-step" aria-current={i === now ? "step" : undefined} data-done={ok}>
                <button type="button" role="checkbox" aria-checked={ok} aria-label={`${s.title} 완료`} className="in-check" onClick={() => onToggle(s.id)}>
                  {ok ? <CheckIcon /> : null}
                </button>
                <button type="button" className="in-step-main" onClick={() => onPick(i)}>
                  <b>
                    <span className="tabular">{i + 1}</span> {s.title}
                    {s.optional ? <em>선택</em> : null}
                  </b>
                  <small>{s.short}</small>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

function CodeBlock({ file, text }: { file: string; text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(t);
  }, [copied]);
  const copy = () => {
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
  };
  return (
    <figure className="in-code">
      <figcaption>
        <span>{file}</span>
        <button type="button" className="wb-btn is-ghost" onClick={copy} aria-label={`${file} 명령 복사`}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "복사했어요" : "복사"}
        </button>
      </figcaption>
      <pre tabIndex={0} aria-label={`${file} 명령`}>
        {text}
      </pre>
    </figure>
  );
}

function StepDetail({ now, done, onToggle, onNext }: { now: number; done: boolean; onToggle: () => void; onNext: () => void }) {
  const s = STEPS[now];
  const last = now === STEPS.length - 1;
  let extra: ReactNode = null;
  if (s.id === "get") {
    extra = (
      <a className="in-file" href={STARTER_ZIP} download>
        <b>harness-starter.zip</b>
        <small className="tabular">{STARTER_FILES.length}개 파일 · 내려받기</small>
      </a>
    );
  } else if (s.id === "check") {
    extra = (
      <a className="in-link" href={laneHref("check")} onClick={linkClick}>
        <b>규칙으로 검사해 보기</b>
        <small>내 코드를 붙여 넣으면 이 사이트에서도 같은 규칙으로 검사해요</small>
      </a>
    );
  }
  return (
    <>
      <h2 className="wb-ph">
        명령
        <span className="wl-ph-sub">
          <b>
            {now + 1}. {s.title}
          </b>
          {s.optional ? <i>선택</i> : null}
        </span>
      </h2>
      <div className="wb-pb in-detail-pb">
        <div className="wb-well in-detail">
          <h3 className="in-h">{s.title}</h3>
          {s.body.map((p, i) => (
            <p key={i} className="in-p">
              <Rich text={p} />
            </p>
          ))}
          {s.code?.map((c) => (
            <CodeBlock key={c.file} {...c} />
          ))}
          {s.note ? (
            <p className="in-note">
              <Rich text={s.note} />
            </p>
          ) : null}
          {extra}
          <div className="in-foot">
            <button type="button" className="wb-btn" role="checkbox" aria-checked={done} onClick={onToggle}>
              <CheckIcon />
              {done ? "완료했어요" : "완료로 표시"}
            </button>
            {last ? (
              <a className="wb-btn is-ghost" href={DOCS_URL} target="_blank" rel="noreferrer">
                설치 문서 열기
              </a>
            ) : (
              <button type="button" className="wb-btn is-ghost" onClick={onNext}>
                다음 단계
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Right({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }) {
  const id = "in-tabs";
  return (
    <>
      <TabBar label="설치 안내" id={id} tabs={TABS} value={tab} onChange={onTab} />
      <div className="wl-tabbody" role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-${tab}`}>
        {tab === "files" ? <Files /> : <RuleList />}
        <p className="wl-muted in-doc">
          자세한 순서는{" "}
          <a href={DOCS_URL} target="_blank" rel="noreferrer">
            스튜디오 문서
          </a>
          에 있어요.
        </p>
      </div>
    </>
  );
}

function Files() {
  return (
    <div className="wl-pad">
      <div className="wl-line">
        <b>스타터 안 파일</b>
        <span className="wl-n tabular">{STARTER_FILES.length}개</span>
      </div>
      <ul className="wl-list-plain">
        {STARTER_FILES.map((f) => (
          <li key={f.path} className="in-item">
            <span className="in-item-h">
              <code>{f.path}</code>
              <span className="wl-n tabular">{fmtSize(f.size)}</span>
            </span>
            <small>{f.role}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RuleList() {
  return (
    <div className="wl-pad">
      <div className="wl-line">
        <b>검사하는 규칙</b>
        <span className="wl-n tabular">{RULES.length}개</span>
      </div>
      <ul className="wl-list-plain">
        {RULES.map((r) => (
          <li key={r.id} className="in-item">
            <span className="in-item-h">
              <b>{r.title}</b>
            </span>
            <small>{plain(r.summary)}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
