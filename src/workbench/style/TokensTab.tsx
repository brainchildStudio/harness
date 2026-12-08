import { contrast } from "@/tokens/color";
import { PAIRING_META, TYPE_STEPS } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { useT } from "../i18n";

type Role = { name: string; token: string; hex: string; on?: string; need: number };

/** 토큰 탭. 지금 다이얼에서 나온 핵심 값: 역할 색과 대비, 모서리, 글자 크기 */
export function TokensTab() {
  const t = useT();
  const { tokens, dials } = useTokens();
  const s = tokens.semantic;
  const v = tokens.vars;
  const roles: Role[] = [
    { name: t("글자", "Text"), token: "text.default", hex: s.text.default, on: s.surface.raised, need: 4.5 },
    { name: t("보조 글자", "Muted text"), token: "text.muted", hex: s.text.muted, on: s.surface.raised, need: 4.5 },
    { name: t("설명 글자", "Subtle text"), token: "text.subtle", hex: s.text.subtle, on: s.surface.raised, need: 4.5 },
    { name: t("버튼", "Button"), token: "accent.default", hex: s.accent.default, on: s.accent.on, need: 4.5 },
    { name: t("브랜드 글자", "Brand text"), token: "accent.text", hex: s.accent.text, on: s.surface.raised, need: 4.5 },
    { name: t("상승 글자", "Up text"), token: "trend.up-text", hex: s.trend.upText, on: s.surface.raised, need: 4.5 },
    { name: t("하락 글자", "Down text"), token: "trend.down-text", hex: s.trend.downText, on: s.surface.raised, need: 4.5 },
    { name: t("완료", "Done"), token: "status.positive", hex: s.status.positive, on: s.surface.raised, need: 3 },
    { name: t("실패", "Failed"), token: "status.negative", hex: s.status.negative, on: s.surface.raised, need: 3 },
    { name: t("주의", "Warning"), token: "status.warning", hex: s.status.warning, on: s.surface.raised, need: 3 },
  ];
  const surfaces: [string, string, string][] = [
    [t("바탕", "Canvas"), "surface.canvas", s.surface.canvas],
    [t("카드", "Card"), "surface.raised", s.surface.raised],
    [t("선", "Line"), "line.default", s.line.default],
  ];

  return (
    <div className="wl-pad st-tok">
      <div className="wl-line">
        <b>{t("역할 색", "Role colors")}</b>
        <span className="wl-n tabular">{tokens.fixes.length ? t(`대비 보정 ${tokens.fixes.length}건`, `${tokens.fixes.length} contrast fixes`) : t("보정 없음", "No fixes")}</span>
      </div>
      <ul className="wl-list-plain">
        {surfaces.map(([name, token, hex]) => (
          <li key={token} className="st-role">
            <i className="wl-sq" style={{ background: hex }} aria-hidden />
            <span className="st-role-n">
              {name}
              <small>{token}</small>
            </span>
            <span className="st-role-v tabular">{hex}</span>
          </li>
        ))}
        {roles.map((r) => {
          const ratio = r.on ? contrast(r.hex, r.on) : 0;
          return (
            <li key={r.token} className="st-role">
              <i className="wl-sq" style={{ background: r.hex }} aria-hidden />
              <span className="st-role-n">
                {r.name}
                <small>{r.token}</small>
              </span>
              <span className="st-role-v tabular">{r.hex}</span>
              <span className="st-ratio tabular" data-ok={ratio >= r.need} title={t(`기준 ${r.need}:1`, `Target ${r.need}:1`)}>
                {ratio.toFixed(1)}:1
              </span>
            </li>
          );
        })}
      </ul>

      <div className="wl-line">
        <b>{t("모서리", "Corners")}</b>
        <span className="wl-n tabular">{t("버튼", "Button")} {v["--radius-2"]}</span>
      </div>
      <ul className="st-radii" aria-label={t("모서리 토큰", "Corner tokens")}>
        {[1, 2, 3, 4].map((n) => (
          <li key={n}>
            <i style={{ borderTopLeftRadius: v[`--radius-${n}`] }} aria-hidden />
            <span>radius-{n}</span>
            <b className="tabular">{v[`--radius-${n}`]}</b>
          </li>
        ))}
      </ul>

      <div className="wl-line">
        <b>{t("글자 크기", "Type size")}</b>
        <span className="wl-n tabular">{t("큰 숫자", "Large number")} {v["--number-lg"]}</span>
      </div>
      <ul className="wl-list-plain">
        {TYPE_STEPS.map((ts) => (
          <li key={ts.name} className="st-type">
            <span style={{ fontSize: Math.min(parseFloat(v[`--text-${ts.name}`] ?? "14"), 24), fontFamily: PAIRING_META[dials.pairing].stack }}>{t("가나다 123", "Abc 123")}</span>
            <small>text-{ts.name}</small>
            <b className="tabular">{v[`--text-${ts.name}`]}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
