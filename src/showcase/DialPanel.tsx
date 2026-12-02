import { ArrowReset20Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { DENSITIES, MOTIONS, NEUTRALS, PAIRINGS, PAIRING_META, PAPERS, PRESETS, RADIUS_MAX, SCALE_MAX, SCALE_MIN, TRENDS, activePreset } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";

const NEUTRAL_LABEL = { cool: "차갑게", neutral: "중간", warm: "따뜻하게" } as const;
const DENSITY_LABEL = { compact: "촘촘", regular: "기본", airy: "여유" } as const;
const MOTION_LABEL = { off: "없음", calm: "차분", lively: "생동" } as const;
const PAPER_LABEL = { tint: "연한 바탕", white: "흰 바탕" } as const;
const TREND_LABEL = { kr: "한국식", global: "글로벌" } as const;

function Row({ label, value, children }: { label: string; value?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold text-secondary">{label}</span>
        {value !== undefined ? <span className="text-[12px] tabular text-tertiary">{value}</span> : null}
      </div>
      {children}
    </div>
  );
}

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="sc-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const HUE_TRACK = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(0.62 0.19 ${i * 30})`).join(", ")})`;

/** 토큰 다이얼 패널. 어느 값을 돌려도 아래 화면 전체가 바로 바뀌어요. */
export function DialPanel() {
  const { dials, set, applyPreset, reset, isDefault, panelOpen, tokens } = useTokens();
  const current = activePreset(dials);
  const accent = tokens.semantic.accent.default;
  const upDown = tokens.semantic.trend;

  return (
    <AnimatePresence initial={false}>
      {panelOpen ? (
        <motion.section
          id="dial-panel"
          aria-label="토큰 다이얼"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: tokens.motion.d3 / 1000 || 0.001, ease: [0.2, 0, 0, 1] }}
          className="overflow-hidden"
        >
          <div className="sc-panel mt-3 p-4 md:p-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[13px] font-semibold text-secondary">프리셋</span>
              {PRESETS.map((p) => {
                const on = current?.slug === p.slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => applyPreset(p.slug)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold ring-1 ring-inset transition-colors duration-mid"
                    style={{ color: on ? "var(--accent-text)" : "var(--text-default)", background: on ? "var(--accent-soft)" : "transparent", ["--tw-ring-color" as string]: on ? "var(--accent-default)" : "var(--line-strong)" } as CSSProperties}
                  >
                    <span className="flex -space-x-1" aria-hidden>
                      {p.swatches.map((c) => (
                        <span key={c} className="size-4 rounded-full ring-1 ring-black/15" style={{ background: c }} />
                      ))}
                    </span>
                    {p.name}
                  </button>
                );
              })}
              {!current ? <span className="text-[12px] text-tertiary">직접 조정한 값이에요</span> : null}
              <button type="button" onClick={reset} disabled={isDefault} className="sc-iconbtn ml-auto w-auto gap-1.5 px-3 text-[13px] font-semibold" style={{ display: "inline-flex", alignItems: "center" }}>
                <ArrowReset20Regular />
                초기화
              </button>
            </div>

            <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              <Row
                label="브랜드 색"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-3 rounded-full ring-1 ring-black/15" style={{ background: accent }} />
                    {accent} · {dials.hue}°
                  </span>
                }
              >
                <input className="sc-range" type="range" min={0} max={360} value={dials.hue} onChange={(e) => set({ hue: Number(e.target.value) })} aria-label="브랜드 색상각" style={{ ["--_track" as string]: HUE_TRACK } as CSSProperties} />
              </Row>
              <Row label="모서리" value={`${dials.radius}px`}>
                <input className="sc-range" type="range" min={0} max={RADIUS_MAX} value={dials.radius} onChange={(e) => set({ radius: Number(e.target.value) })} aria-label="모서리 둥글기" />
              </Row>
              <Row label="숫자 크기" value={`${dials.scale}%`}>
                <input className="sc-range" type="range" min={SCALE_MIN} max={SCALE_MAX} value={dials.scale} onChange={(e) => set({ scale: Number(e.target.value) })} aria-label="큰 숫자 크기" />
              </Row>
              <Row label="글꼴">
                <div className="sc-seg" role="radiogroup" aria-label="글꼴">
                  {PAIRINGS.map((p) => (
                    <button key={p} type="button" role="radio" aria-checked={dials.pairing === p} onClick={() => set({ pairing: p })} title={PAIRING_META[p].note} style={{ fontFamily: PAIRING_META[p].stack }}>
                      {p === "pretendard" ? "Pretendard" : p === "geist" ? "Geist" : "Manrope"}
                    </button>
                  ))}
                </div>
              </Row>
              <Row label="중성색 온도">
                <Seg label="중성색 온도" value={dials.neutral} onChange={(v) => set({ neutral: v })} options={NEUTRALS.map((v) => ({ value: v, label: NEUTRAL_LABEL[v] }))} />
              </Row>
              <Row label="바탕">
                <Seg label="바탕" value={dials.paper} onChange={(v) => set({ paper: v })} options={PAPERS.map((v) => ({ value: v, label: PAPER_LABEL[v] }))} />
              </Row>
              <Row label="밀도">
                <Seg label="밀도" value={dials.density} onChange={(v) => set({ density: v })} options={DENSITIES.map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
              </Row>
              <Row label="모션">
                <Seg label="모션" value={dials.motion} onChange={(v) => set({ motion: v })} options={MOTIONS.map((v) => ({ value: v, label: MOTION_LABEL[v] }))} />
              </Row>
              <Row
                label="등락색"
                value={
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <span style={{ color: upDown.upText }}>▲ 상승</span>
                    <span style={{ color: upDown.downText }}>▼ 하락</span>
                  </span>
                }
              >
                <Seg label="등락색" value={dials.trend} onChange={(v) => set({ trend: v })} options={TRENDS.map((v) => ({ value: v, label: TREND_LABEL[v] }))} />
              </Row>
            </div>
            <p className="mb-0 mt-3 text-[12px] text-tertiary">
              값을 돌리면 아래 화면이 바로 바뀌고, 주소창에도 담겨 링크로 공유할 수 있어요. 글자 색은 바탕과의 대비가 4.5:1에 못 미치면 자동으로 고쳐요
              {tokens.fixes.length ? ` (지금 ${tokens.fixes.length}건)` : ""}.
            </p>
          </div>
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}

