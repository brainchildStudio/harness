import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { APP_PRESET, DENSITIES, FINISHES, MOTIONS, NEUTRALS, PAIRINGS, PAIRING_META, PAPERS, PRESETS, RADIUS_MAX, SCALE_MAX, SCALE_MIN, TRENDS, activePreset, buildTokens } from "@/tokens/engine";
import { colorName } from "@/tokens/colorName";
import { useTokens } from "@/tokens/useTokens";
import { useLang, useT } from "../i18n";
import { colorLabel, pairingNote, presetName } from "../labels";
import { ChevronIcon, ResetIcon } from "./icons";

const LABEL = {
  neutral: { cool: ["차갑게", "Cool"], neutral: ["중간", "Neutral"], warm: ["따뜻하게", "Warm"] },
  density: { compact: ["촘촘", "Compact"], regular: ["기본", "Regular"], airy: ["여유", "Airy"] },
  motion: { off: ["없음", "Off"], calm: ["차분", "Calm"], lively: ["생동", "Lively"] },
  paper: { tint: ["연한 바탕", "Tinted"], white: ["흰 바탕", "White"], ink: ["어두운 셸", "Dark shell"] },
  finish: { flat: ["평면", "Flat"], glass: ["유리", "Glass"] },
  trend: { kr: ["한국식", "Korean"], global: ["글로벌", "Global"] },
} as const;
const HUE_TRACK = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(0.62 0.19 ${i * 30})`).join(", ")})`;

/** 접히는 섹션. 머리 28, 속은 위 2 / 옆 12 / 아래 6 */
function Section({ title, hint, children, startOpen = true }: { title: string; hint?: ReactNode; children: ReactNode; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <section className="wl-sec" aria-label={title}>
      <button type="button" className="wl-sec-h" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <ChevronIcon open={open} />
        <b>{title}</b>
        {hint !== undefined ? <span className="wl-sec-v">{hint}</span> : null}
      </button>
      {open ? <div className="wl-sec-b">{children}</div> : null}
    </section>
  );
}

/** 라벨과 값을 한 줄에, 컨트롤은 그 아래에 */
function Row({ label, value, children }: { label: string; value?: ReactNode; children: ReactNode }) {
  return (
    <div className="wl-dr">
      <div className="wl-dr-h">
        <span>{label}</span>
        {value !== undefined ? <span className="wl-dr-v">{value}</span> : null}
      </div>
      {children}
    </div>
  );
}

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; style?: CSSProperties; title?: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="wl-seg wl-seg-fill" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)} style={o.style} title={o.title}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Range({ label, value, min, max, onChange, track }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; track?: string }) {
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return <input className="wl-range" type="range" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} style={{ "--p": fill, ...(track ? { "--track": track } : {}) } as CSSProperties} />;
}

/** 다이얼 탭. 지금 다이얼 패널의 기능을 형제 밀도로 다시 배치했어요 */
export function DialTab({ presets = true }: { presets?: boolean } = {}) {
  const t = useT();
  const lang = useLang();
  const L = <G extends keyof typeof LABEL>(g: G, v: keyof (typeof LABEL)[G]) => (LABEL[g][v] as readonly [string, string])[lang === "en" ? 1 : 0];
  const { dials, set, applyPreset, reset, isDefault, tokens } = useTokens();
  const current = activePreset(dials);
  const button = dials.primary ?? tokens.semantic.accent.default;
  const point = dials.secondary && dials.secondary !== button ? dials.secondary : null;
  const colorSaid = dials.primary ? t(`버튼 ${colorName(button)}${point ? ` · 포인트 ${colorName(point)}` : ""}`, `Button ${colorLabel("en", colorName(button))}${point ? ` · Accent ${colorLabel("en", colorName(point))}` : ""}`) : `${t(colorName(button), colorLabel("en", colorName(button)))} · ${dials.hue}°`;
  // 쉘은 늘 어두워서 등락색 글자도 어두운 바탕용 값으로 보여요
  const upDown = useMemo(() => buildTokens({ ...dials, theme: "dark" }).semantic.trend, [dials]);

  return (
    <div className="wl-dial">
      <div className="wl-dial-top">
        <span>{current ? presetName(lang, current.slug, current.name) : t("직접 조정함", "Custom")}</span>
        <button type="button" className="wl-tool" onClick={reset} disabled={isDefault} title={t("처음 값으로 되돌리기", "Back to the initial values")}>
          <ResetIcon />
          {t("초기화", "Reset")}
        </button>
      </div>

      {presets ? <Section title={t("프리셋", "Presets")}>
        <div className="wl-presets">
          {[APP_PRESET, ...PRESETS.filter((p) => p !== APP_PRESET)].map((p) => (
            <button key={p.slug} type="button" aria-pressed={current?.slug === p.slug} onClick={() => applyPreset(p.slug)}>
              <span className="wl-sw" aria-hidden>
                {p.swatches.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
              {presetName(lang, p.slug, p.name)}
            </button>
          ))}
        </div>
      </Section> : null}

      <Section title={t("색", "Color")}>
        <Row
          label={t("브랜드 색", "Brand color")}
          value={
            <>
              <i className="wl-dot" style={{ background: button }} aria-hidden />
              {point ? <i className="wl-dot wl-dot-2" style={{ background: point }} aria-hidden /> : null}
              {colorSaid}
            </>
          }
        >
          <Range label={t(`브랜드 색상각 ${dials.hue}도`, `Brand hue ${dials.hue} degrees`)} value={dials.hue} min={0} max={360} onChange={(hue) => set({ hue })} track={HUE_TRACK} />
        </Row>
      </Section>

      <Section title={t("모양", "Shape")}>
        <Row label={t("모서리", "Corners")} value={`${dials.radius}px`}>
          <Range label={t("모서리 둥글기", "Corner radius")} value={dials.radius} min={0} max={RADIUS_MAX} onChange={(radius) => set({ radius })} />
        </Row>
        <Row label={t("숫자 크기", "Number size")} value={`${dials.scale}%`}>
          <Range label={t("큰 숫자 크기", "Large number size")} value={dials.scale} min={SCALE_MIN} max={SCALE_MAX} onChange={(scale) => set({ scale })} />
        </Row>
      </Section>

      <Section title={t("글자", "Type")}>
        <Row label={t("글꼴", "Typeface")}>
          <Seg label={t("글꼴", "Typeface")} value={dials.pairing} onChange={(pairing) => set({ pairing })} options={PAIRINGS.map((p) => ({ value: p, label: p === "pretendard" ? "Pretendard" : p === "geist" ? "Geist" : "Manrope", style: { fontFamily: PAIRING_META[p].stack }, title: pairingNote(lang, p, PAIRING_META[p].note) }))} />
        </Row>
      </Section>

      <Section title={t("바탕", "Surface")}>
        <Row label={t("중성색 온도", "Neutral temperature")}>
          <Seg label={t("중성색 온도", "Neutral temperature")} value={dials.neutral} onChange={(neutral) => set({ neutral })} options={NEUTRALS.map((v) => ({ value: v, label: L("neutral", v) }))} />
        </Row>
        <Row label={t("면의 결", "Surface finish")}>
          <Seg label={t("면의 결", "Surface finish")} value={dials.finish} onChange={(finish) => set({ finish })} options={FINISHES.map((v) => ({ value: v, label: L("finish", v) }))} />
        </Row>
        <Row label={t("바탕", "Background")}>
          <Seg label={t("바탕", "Background")} value={dials.paper} onChange={(paper) => set({ paper })} options={PAPERS.map((v) => ({ value: v, label: L("paper", v) }))} />
        </Row>
      </Section>

      <Section title={t("밀도와 모션", "Density and motion")}>
        <Row label={t("밀도", "Density")}>
          <Seg label={t("밀도", "Density")} value={dials.density} onChange={(density) => set({ density })} options={DENSITIES.map((v) => ({ value: v, label: L("density", v) }))} />
        </Row>
        <Row label={t("모션", "Motion")}>
          <Seg label={t("모션", "Motion")} value={dials.motion} onChange={(motion) => set({ motion })} options={MOTIONS.map((v) => ({ value: v, label: L("motion", v) }))} />
        </Row>
      </Section>

      <Section
        title={t("등락색", "Up and down colors")}
        hint={
          <>
            <span style={{ color: upDown.upText }}>▲ {t("상승", "Up")}</span> <span style={{ color: upDown.downText }}>▼ {t("하락", "Down")}</span>
          </>
        }
      >
        <Seg label={t("등락색", "Up and down colors")} value={dials.trend} onChange={(trend) => set({ trend })} options={TRENDS.map((v) => ({ value: v, label: L("trend", v) }))} />
      </Section>

      <p className="wl-note">{t(`값은 바로 작품에 반영되고 이 브라우저에 저장돼요. 글자 색은 바탕과의 대비가 4.5:1에 못 미치면 자동으로 고쳐요${tokens.fixes.length ? ` (지금 ${tokens.fixes.length}건)` : ""}.`, `Values apply to the work right away and are saved in this browser. Text color is fixed automatically if its contrast with the background falls below 4.5:1${tokens.fixes.length ? ` (${tokens.fixes.length} now)` : ""}.`)}</p>
    </div>
  );
}
