import { EmptyMark } from "../icons";
import { CheckIcon } from "../library/icons";
import { useT } from "../i18n";
import { byRule, type Marked, type Report } from "./engine";

type Props = { report: Report | null; marked: Marked | null; sel: number; stale: boolean; onSel: (i: number) => void };

/** 왼쪽 판 「위반 목록」: 맨 위에 건수 요약, 아래에 규칙별 묶음 */
export function ListPane({ report, marked, sel, stale, onSel }: Props) {
  const t = useT();
  if (!report || !marked) {
    return (
      <>
        <h2 className="wb-ph">{t("위반 목록", "Violations")}</h2>
        <div className="wb-pb">
          <div className="wb-well">
            <div className="wb-empty">
              <EmptyMark />
              <b>{t("검사한 코드가 없어요", "No code checked yet")}</b>
              <p>{t("코드를 붙여 넣고 검사하면 어긴 곳을 규칙별로 모아 보여 줘요", "Paste code and run a check to see violations grouped by rule")}</p>
            </div>
          </div>
        </div>
      </>
    );
  }
  const groups = byRule(marked);
  return (
    <>
      <h2 className="wb-ph">
        {t("위반 목록", "Violations")}
        <span className="wl-ph-n tabular">{report.violations.length}</span>
      </h2>
      <div className="ck-sum" data-stale={stale}>
        <b className="tabular">{t(`${report.violations.length}건`, `${report.violations.length}`)}</b>
        <span>
          {t(`오류 ${report.errors} · 주의 ${report.warnings}`, `${report.errors} errors · ${report.warnings} warnings`)}
        </span>
        <span className="ck-sum-fix">
          <CheckIcon />
          {t(`자동 수정 가능 ${report.fixable}건`, `${report.fixable} auto-fixable`)}
        </span>
      </div>
      {report.violations.length === 0 ? (
        <div className="wl-empty">
          <b>{t("어긴 곳이 없어요", "No violations")}</b>
          <p>{t("켜 둔 규칙을 모두 지켰어요", "Every enabled rule is followed")}</p>
        </div>
      ) : (
        <div className="ck-groups" data-stale={stale}>
          {groups.map((g) => (
            <section key={g.rule.id} aria-label={t(g.rule.title, g.rule.titleEn)}>
              <h3 className="ck-gh">
                <span>{t(g.rule.title, g.rule.titleEn)}</span>
                <i className="tabular">{g.items.length}</i>
              </h3>
              <ul>
                {g.items.map((x) => (
                  <li key={x.id}>
                    <button type="button" className="ck-row" aria-pressed={x.id === sel} onClick={() => onSel(x.id)}>
                      <span className="ck-pn" data-sev={x.v.severity}>
                        {x.n}
                      </span>
                      <span className="ck-ln tabular">{t(`${x.v.line}줄`, `L${x.v.line}`)}</span>
                      <span className="ck-sn">{x.v.snippet}</span>
                      {x.v.fix ? (
                        <span className="ck-auto" title={t("자동 수정 가능", "Auto-fixable")} role="img" aria-label={t("자동 수정 가능", "Auto-fixable")}>
                          <CheckIcon />
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
