import { GROUP_LABEL } from "../../../rules/rules.ts";
import { pairOf, ruleOf, RULE_LIST, type Cfg, type Marked, type Report } from "./engine";

type Item = Marked["items"][number];
type Step = { n: number; score: number };

const plain = (s: string) => s.replace(/`/g, "");

function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="wl-empty">
      <b>{title}</b>
      <p>{hint}</p>
    </div>
  );
}

type DetailProps = { report: Report | null; marked: Marked | null; item: Item | null; stale: boolean; trail: Step[]; canUndo: boolean; onUndo: () => void; onPick: (i: number) => void; fix?: () => void };

/** 고른 위반의 규칙 설명, 고치는 법, 전후 한 줄. 아래에 자동 수정 */
export function DetailPane({ report, marked, item, stale, trail, canUndo, onUndo, onPick, fix }: DetailProps) {
  if (!report || !marked) return <Empty title="고를 위반이 없어요" hint="검사하면 어긴 규칙과 고치는 법을 여기에 보여 줘요" />;
  const rule = item ? ruleOf(item.v.ruleId) : undefined;
  const pin = item ? marked.pins.find((p) => p.n === item.n) : undefined;
  const pair = item ? pairOf(report.text, item.v) : null;
  const left = report.violations.length - report.fixable;
  return (
    <div className="ck-detail">
      <div className="ck-scroll">
        {item && rule && pair ? (
          <div className="ck-d" data-stale={stale}>
            <div className="ck-d-top">
              <span className="ck-pn" data-sev={item.v.severity}>
                {item.n}
              </span>
              <b>{rule.title}</b>
              <span className="wl-n tabular">{item.v.line}줄</span>
            </div>
            <div className="wl-rule-id">
              {rule.id} · {item.v.severity === "error" ? "오류" : "주의"}
              {item.v.fix ? " · 자동 수정 가능" : ""}
            </div>
            <p className="ck-p">{item.v.message}</p>
            <h3>고치는 법</h3>
            <p className="ck-p">{item.v.how}</p>
            <h3>왜 지켜요</h3>
            <p className="ck-p ck-why">{plain(rule.why)}</p>
            <h3>{pair.real ? "고치기 전" : "어긴 코드"}</h3>
            <pre className="ck-pre" data-kind="bad">
              {pair.before}
            </pre>
            <h3>{pair.real ? "자동 수정 뒤" : "이렇게 써요"}</h3>
            <pre className="ck-pre" data-kind="good">
              {pair.after}
            </pre>
            {pin && pin.ids.length > 1 ? (
              <>
                <h3 className="tabular">같은 자리의 위반 {pin.ids.length}건</h3>
                <ul className="wl-list-plain">
                  {pin.ids.map((i) => (
                    <li key={i}>
                      <button type="button" className="ck-mini" aria-pressed={marked.items[i].id === item.id} onClick={() => onPick(i)}>
                        {ruleOf(marked.items[i].v.ruleId)?.title}
                        <span className="wl-n tabular">{marked.items[i].v.line}줄</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        ) : (
          <Empty title="어긴 곳이 없어요" hint="켜 둔 규칙을 모두 지켰어요" />
        )}
      </div>
      <div className="ck-foot">
        <p className="wl-muted tabular">
          {trail.length > 1 ? `${trail.map((t) => t.n).join("건 → ")}건` : `위반 ${report.violations.length}건`} · 자동 수정 가능 {report.fixable}건, 직접 고칠 것 {left}건
        </p>
        <button type="button" className="wb-btn is-primary ck-fixbtn" disabled={!fix} onClick={fix} title={fix ? undefined : report.fixable === 0 ? "고칠 수 있는 위반이 없어요" : "코드를 고쳤다면 다시 검사해요"}>
          자동 수정{report.fixable ? ` ${report.fixable}건` : ""}
        </button>
        {canUndo ? (
          <button type="button" className="wb-btn ck-undo" onClick={onUndo}>
            고치기 전으로
          </button>
        ) : null}
      </div>
    </div>
  );
}

const TONES: { value: Cfg["tone"]; label: string }[] = [
  { value: "haeyo", label: "해요체" },
  { value: "hapsyo", label: "합쇼체" },
];

/** 규칙 12개. 켜고 끄고, 문구 어조를 골라요 */
export function RulesPane({ cfg, onCfg, report }: { cfg: Cfg; onCfg: (c: Cfg) => void; report: Report | null }) {
  const groups = [...new Set(RULE_LIST.map((r) => r.group))];
  const count = (id: string) => report?.violations.filter((v) => v.ruleId === id).length ?? 0;
  const on = RULE_LIST.length - cfg.off.length;
  return (
    <div className="wl-pad ck-rules">
      <div className="wl-line">
        <b>문구 어조</b>
        <div className="wl-seg" role="radiogroup" aria-label="문구 어조">
          {TONES.map((t) => (
            <button key={t.value} type="button" role="radio" aria-checked={cfg.tone === t.value} onClick={() => onCfg({ ...cfg, tone: t.value })}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <p className="wl-muted tabular">
        켜진 규칙 {on}개, 전체 {RULE_LIST.length}개
      </p>
      {groups.map((g) => (
        <section key={g} aria-label={GROUP_LABEL[g]} className="wl-rg">
          <h3>{GROUP_LABEL[g]}</h3>
          <ul className="wl-list-plain">
            {RULE_LIST.filter((r) => r.group === g).map((r) => {
              const off = cfg.off.includes(r.id);
              const idle = (r.id === "copy/hapsyo" && cfg.tone === "haeyo") || (r.id === "copy/haeyo" && cfg.tone === "hapsyo");
              const n = count(r.id);
              return (
                <li key={r.id} className="ck-rule" data-idle={idle} title={plain(r.summary)}>
                  <button type="button" role="switch" aria-checked={!off} aria-label={`${r.title} 켜기`} className="ck-sw" onClick={() => onCfg({ ...cfg, off: off ? cfg.off.filter((x) => x !== r.id) : [...cfg.off, r.id] })} />
                  <span className="ck-rule-t">
                    {r.title}
                    <i>{idle ? (r.id === "copy/hapsyo" ? "합쇼체를 고르면 켜져요" : "해요체를 고르면 켜져요") : r.id}</i>
                  </span>
                  <span className="wl-n tabular">{report && !off && !idle ? (n ? `${n}건` : "통과") : ""}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
