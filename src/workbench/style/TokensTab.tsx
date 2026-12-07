import { contrast } from "@/tokens/color";
import { PAIRING_META, TYPE_STEPS } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";

type Role = { name: string; token: string; hex: string; on?: string; need: number };

/** 토큰 탭. 지금 다이얼에서 나온 핵심 값: 역할 색과 대비, 모서리, 글자 크기 */
export function TokensTab() {
  const { tokens, dials } = useTokens();
  const s = tokens.semantic;
  const v = tokens.vars;
  const roles: Role[] = [
    { name: "글자", token: "text.default", hex: s.text.default, on: s.surface.raised, need: 4.5 },
    { name: "보조 글자", token: "text.muted", hex: s.text.muted, on: s.surface.raised, need: 4.5 },
    { name: "설명 글자", token: "text.subtle", hex: s.text.subtle, on: s.surface.raised, need: 4.5 },
    { name: "버튼", token: "accent.default", hex: s.accent.default, on: s.accent.on, need: 4.5 },
    { name: "브랜드 글자", token: "accent.text", hex: s.accent.text, on: s.surface.raised, need: 4.5 },
    { name: "상승 글자", token: "trend.up-text", hex: s.trend.upText, on: s.surface.raised, need: 4.5 },
    { name: "하락 글자", token: "trend.down-text", hex: s.trend.downText, on: s.surface.raised, need: 4.5 },
    { name: "완료", token: "status.positive", hex: s.status.positive, on: s.surface.raised, need: 3 },
    { name: "실패", token: "status.negative", hex: s.status.negative, on: s.surface.raised, need: 3 },
    { name: "주의", token: "status.warning", hex: s.status.warning, on: s.surface.raised, need: 3 },
  ];
  const surfaces: [string, string, string][] = [
    ["바탕", "surface.canvas", s.surface.canvas],
    ["카드", "surface.raised", s.surface.raised],
    ["선", "line.default", s.line.default],
  ];

  return (
    <div className="wl-pad st-tok">
      <div className="wl-line">
        <b>역할 색</b>
        <span className="wl-n tabular">{tokens.fixes.length ? `대비 보정 ${tokens.fixes.length}건` : "보정 없음"}</span>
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
              <span className="st-ratio tabular" data-ok={ratio >= r.need} title={`기준 ${r.need}:1`}>
                {ratio.toFixed(1)}:1
              </span>
            </li>
          );
        })}
      </ul>

      <div className="wl-line">
        <b>모서리</b>
        <span className="wl-n tabular">버튼 {v["--radius-2"]}</span>
      </div>
      <ul className="st-radii" aria-label="모서리 토큰">
        {[1, 2, 3, 4].map((n) => (
          <li key={n}>
            <i style={{ borderTopLeftRadius: v[`--radius-${n}`] }} aria-hidden />
            <span>radius-{n}</span>
            <b className="tabular">{v[`--radius-${n}`]}</b>
          </li>
        ))}
      </ul>

      <div className="wl-line">
        <b>글자 크기</b>
        <span className="wl-n tabular">큰 숫자 {v["--number-lg"]}</span>
      </div>
      <ul className="wl-list-plain">
        {TYPE_STEPS.map((t) => (
          <li key={t.name} className="st-type">
            <span style={{ fontSize: Math.min(parseFloat(v[`--text-${t.name}`] ?? "14"), 24), fontFamily: PAIRING_META[dials.pairing].stack }}>가나다 123</span>
            <small>text-{t.name}</small>
            <b className="tabular">{v[`--text-${t.name}`]}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
