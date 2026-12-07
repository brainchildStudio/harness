import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { APP_PRESET, DENSITIES, FINISHES, MOTIONS, NEUTRALS, PAIRINGS, PAIRING_META, PAPERS, PRESETS, RADIUS_MAX, SCALE_MAX, SCALE_MIN, TRENDS, activePreset, buildTokens } from "@/tokens/engine";
import { colorName } from "@/tokens/colorName";
import { useTokens } from "@/tokens/useTokens";
import { ChevronIcon, ResetIcon } from "./icons";

const NEUTRAL_LABEL = { cool: "차갑게", neutral: "중간", warm: "따뜻하게" } as const;
const DENSITY_LABEL = { compact: "촘촘", regular: "기본", airy: "여유" } as const;
const MOTION_LABEL = { off: "없음", calm: "차분", lively: "생동" } as const;
const PAPER_LABEL = { tint: "연한 바탕", white: "흰 바탕", ink: "어두운 셸" } as const;
const FINISH_LABEL = { flat: "평면", glass: "유리" } as const;
const TREND_LABEL = { kr: "한국식", global: "글로벌" } as const;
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
  const { dials, set, applyPreset, reset, isDefault, tokens } = useTokens();
  const current = activePreset(dials);
  const button = dials.primary ?? tokens.semantic.accent.default;
  const point = dials.secondary && dials.secondary !== button ? dials.secondary : null;
  const colorSaid = dials.primary ? `버튼 ${colorName(button)}${point ? ` · 포인트 ${colorName(point)}` : ""}` : `${colorName(button)} · ${dials.hue}°`;
  // 쉘은 늘 어두워서 등락색 글자도 어두운 바탕용 값으로 보여요
  const upDown = useMemo(() => buildTokens({ ...dials, theme: "dark" }).semantic.trend, [dials]);

  return (
    <div className="wl-dial">
      <div className="wl-dial-top">
        <span>{current ? current.name : "직접 조정함"}</span>
        <button type="button" className="wl-tool" onClick={reset} disabled={isDefault} title="처음 값으로 되돌리기">
          <ResetIcon />
          초기화
        </button>
      </div>

      {presets ? <Section title="프리셋">
        <div className="wl-presets">
          {[APP_PRESET, ...PRESETS.filter((p) => p !== APP_PRESET)].map((p) => (
            <button key={p.slug} type="button" aria-pressed={current?.slug === p.slug} onClick={() => applyPreset(p.slug)}>
              <span className="wl-sw" aria-hidden>
                {p.swatches.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </Section> : null}

      <Section title="색">
        <Row
          label="브랜드 색"
          value={
            <>
              <i className="wl-dot" style={{ background: button }} aria-hidden />
              {point ? <i className="wl-dot wl-dot-2" style={{ background: point }} aria-hidden /> : null}
              {colorSaid}
            </>
          }
        >
          <Range label={`브랜드 색상각 ${dials.hue}도`} value={dials.hue} min={0} max={360} onChange={(hue) => set({ hue })} track={HUE_TRACK} />
        </Row>
      </Section>

      <Section title="모양">
        <Row label="모서리" value={`${dials.radius}px`}>
          <Range label="모서리 둥글기" value={dials.radius} min={0} max={RADIUS_MAX} onChange={(radius) => set({ radius })} />
        </Row>
        <Row label="숫자 크기" value={`${dials.scale}%`}>
          <Range label="큰 숫자 크기" value={dials.scale} min={SCALE_MIN} max={SCALE_MAX} onChange={(scale) => set({ scale })} />
        </Row>
      </Section>

      <Section title="글자">
        <Row label="글꼴">
          <Seg label="글꼴" value={dials.pairing} onChange={(pairing) => set({ pairing })} options={PAIRINGS.map((p) => ({ value: p, label: p === "pretendard" ? "Pretendard" : p === "geist" ? "Geist" : "Manrope", style: { fontFamily: PAIRING_META[p].stack }, title: PAIRING_META[p].note }))} />
        </Row>
      </Section>

      <Section title="바탕">
        <Row label="중성색 온도">
          <Seg label="중성색 온도" value={dials.neutral} onChange={(neutral) => set({ neutral })} options={NEUTRALS.map((v) => ({ value: v, label: NEUTRAL_LABEL[v] }))} />
        </Row>
        <Row label="면의 결">
          <Seg label="면의 결" value={dials.finish} onChange={(finish) => set({ finish })} options={FINISHES.map((v) => ({ value: v, label: FINISH_LABEL[v] }))} />
        </Row>
        <Row label="바탕">
          <Seg label="바탕" value={dials.paper} onChange={(paper) => set({ paper })} options={PAPERS.map((v) => ({ value: v, label: PAPER_LABEL[v] }))} />
        </Row>
      </Section>

      <Section title="밀도와 모션">
        <Row label="밀도">
          <Seg label="밀도" value={dials.density} onChange={(density) => set({ density })} options={DENSITIES.map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
        </Row>
        <Row label="모션">
          <Seg label="모션" value={dials.motion} onChange={(motion) => set({ motion })} options={MOTIONS.map((v) => ({ value: v, label: MOTION_LABEL[v] }))} />
        </Row>
      </Section>

      <Section
        title="등락색"
        hint={
          <>
            <span style={{ color: upDown.upText }}>▲ 상승</span> <span style={{ color: upDown.downText }}>▼ 하락</span>
          </>
        }
      >
        <Seg label="등락색" value={dials.trend} onChange={(trend) => set({ trend })} options={TRENDS.map((v) => ({ value: v, label: TREND_LABEL[v] }))} />
      </Section>

      <p className="wl-note">값은 바로 작품에 반영되고 이 브라우저에 저장돼요. 글자 색은 바탕과의 대비가 4.5:1에 못 미치면 자동으로 고쳐요{tokens.fixes.length ? ` (지금 ${tokens.fixes.length}건)` : ""}.</p>
    </div>
  );
}
