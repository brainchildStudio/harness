import { ArrowDownload20Regular, ArrowReset20Regular } from "@fluentui/react-icons";
import { type CSSProperties, type ReactNode } from "react";
import { APP_PRESET, DENSITIES, FINISHES, MOTIONS, NEUTRALS, PAIRINGS, PAIRING_META, PAPERS, PRESETS, RADIUS_MAX, SCALE_MAX, SCALE_MIN, TRENDS, activePreset } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Button } from "@/ui";
import { colorName } from "@/tokens/colorName";
import { setDialOpen, type DialMode } from "./dialView";
import { ICON_BUTTON, SideSheet } from "./SideSheet";

const NEUTRAL_LABEL = { cool: "차갑게", neutral: "중간", warm: "따뜻하게" } as const;
const DENSITY_LABEL = { compact: "촘촘", regular: "기본", airy: "여유" } as const;
const MOTION_LABEL = { off: "없음", calm: "차분", lively: "생동" } as const;
const PAPER_LABEL = { tint: "연한 바탕", white: "흰 바탕", ink: "어두운 셸" } as const;
const FINISH_LABEL = { flat: "평면", glass: "유리" } as const;
const TREND_LABEL = { kr: "한국식", global: "글로벌" } as const;

/** 패널 안의 묶음. 패널 자체가 카드라서 소제목과 구분선만 둬요 */
function Group({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="border-t border-line py-5 first:border-t-0 first:pt-3">
      <div className="mb-3 flex min-h-8 items-center justify-between gap-2">
        <h3 className="m-0 text-[16px] font-semibold text-[var(--text-default)]">{title}</h3>
        {action}
      </div>
      <div className="grid gap-2">{children}</div>
    </section>
  );
}

function Row({ label, value, children }: { label: string; value?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-0 flex items-baseline justify-between gap-2">
        <span className="text-[14px] font-semibold text-[var(--text-muted)]">{label}</span>
        {value !== undefined ? <span className="text-[12px] tabular text-[var(--text-subtle)]">{value}</span> : null}
      </div>
      {children}
    </div>
  );
}

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="sc-seg w-full [&>button]:min-w-0 [&>button]:flex-1 [&>button]:px-2" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const HUE_TRACK = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(0.62 0.19 ${i * 30})`).join(", ")})`;

/** 다이얼 시트. 붙는 자리(사이드바·플로팅·전체 페이지·아래 시트)는 셸이 정해요 */
export function DialPanel({ at, onExport }: { at: DialMode | "sheet"; onExport: () => void }) {
  const { dials, set, applyPreset, reset, isDefault, tokens } = useTokens();
  const current = activePreset(dials);
  // 값 표기: 버튼 색과 포인트 색을 이름으로. 색상각만 돌린 값은 브랜드 색 이름과 각도
  const button = dials.primary ?? tokens.semantic.accent.default;
  const point = dials.secondary && dials.secondary !== button ? dials.secondary : null;
  const colorSaid = dials.primary ? `버튼 ${colorName(button)}${point ? ` · 포인트 ${colorName(point)}` : ""}` : `${colorName(button)} · ${dials.hue}°`;
  const upDown = tokens.semantic.trend;

  return (
    <SideSheet
      at={at}
      id="dial-panel"
      label="다이얼"
      title="다이얼"
      sub={current ? current.name : "직접 조정함"}
      onClose={() => setDialOpen(false)}
      actions={
        <button type="button" className={ICON_BUTTON} aria-label="초기화" title="초기화" onClick={reset} disabled={isDefault}>
          <ArrowReset20Regular />
        </button>
      }
      footer={
        <Button block icon={<ArrowDownload20Regular />} onClick={onExport}>
          토큰 내보내기
        </Button>
      }
    >
      <Group title="프리셋">
                <div className="grid gap-2">
                  {[APP_PRESET, ...PRESETS.filter((p) => p !== APP_PRESET)].map((p) => {
                    const on = current?.slug === p.slug;
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        aria-pressed={on}
                        onClick={() => applyPreset(p.slug)}
                        className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--sc-r-ctl)] px-4 text-left text-[14px] font-semibold ring-1 ring-inset transition-colors duration-mid"
                        style={{ color: on ? "var(--accent-text)" : "var(--text-default)", background: on ? "var(--accent-soft)" : "transparent", ["--tw-ring-color" as string]: on ? "color-mix(in oklab, var(--accent-text) 50%, transparent)" : "var(--line-default)" } as CSSProperties}
                      >
                        <span className="flex -space-x-1" aria-hidden>
                          {p.swatches.map((c) => (
                            <span key={c} className="size-4 rounded-full ring-1 ring-white/25" style={{ background: c }} />
                          ))}
                        </span>
                        {p.name}
                      </button>
                    );
                  })}
                </div>
                {!current ? <p className="m-0 text-[12px] text-[var(--text-subtle)]">직접 조정한 값이에요</p> : null}
              </Group>

              <Group title="색">
                <Row
                  label="브랜드 색"
                  value={
                    <span className="inline-flex items-center gap-2">
                      <span className="flex items-center" aria-hidden>
                        <span className="size-3 rounded-full ring-1 ring-white/35" style={{ background: button }} />
                        {point ? <span className="-ml-1 size-3 rounded-full ring-2 ring-[var(--surface-raised)]" style={{ background: point }} /> : null}
                      </span>
                      {colorSaid}
                    </span>
                  }
                >
                  <input className="sc-range" type="range" min={0} max={360} value={dials.hue} onChange={(e) => set({ hue: Number(e.target.value) })} aria-label={`브랜드 색상각 ${dials.hue}도`} style={{ ["--_track" as string]: HUE_TRACK } as CSSProperties} />
                </Row>
              </Group>

              <Group title="모양">
                <Row label="모서리" value={`${dials.radius}px`}>
                  <input className="sc-range" type="range" min={0} max={RADIUS_MAX} value={dials.radius} onChange={(e) => set({ radius: Number(e.target.value) })} aria-label="모서리 둥글기" />
                </Row>
                <Row label="숫자 크기" value={`${dials.scale}%`}>
                  <input className="sc-range" type="range" min={SCALE_MIN} max={SCALE_MAX} value={dials.scale} onChange={(e) => set({ scale: Number(e.target.value) })} aria-label="큰 숫자 크기" />
                </Row>
              </Group>

              <Group title="글자">
                <Row label="글꼴">
                  <div className="sc-seg w-full [&>button]:min-w-0 [&>button]:flex-1 [&>button]:px-2" role="radiogroup" aria-label="글꼴">
                    {PAIRINGS.map((p) => (
                      <button key={p} type="button" role="radio" aria-checked={dials.pairing === p} onClick={() => set({ pairing: p })} title={PAIRING_META[p].note} style={{ fontFamily: PAIRING_META[p].stack }}>
                        {p === "pretendard" ? "Pretendard" : p === "geist" ? "Geist" : "Manrope"}
                      </button>
                    ))}
                  </div>
                </Row>
              </Group>

              <Group title="바탕">
                <Row label="중성색 온도">
                  <Seg label="중성색 온도" value={dials.neutral} onChange={(v) => set({ neutral: v })} options={NEUTRALS.map((v) => ({ value: v, label: NEUTRAL_LABEL[v] }))} />
                </Row>
                <Row label="면의 결">
                  <Seg label="면의 결" value={dials.finish} onChange={(v) => set({ finish: v })} options={FINISHES.map((v) => ({ value: v, label: FINISH_LABEL[v] }))} />
                </Row>
                <Row label="바탕">
                  <Seg label="바탕" value={dials.paper} onChange={(v) => set({ paper: v })} options={PAPERS.map((v) => ({ value: v, label: PAPER_LABEL[v] }))} />
                </Row>
              </Group>

              <Group title="밀도와 모션">
                <Row label="밀도">
                  <Seg label="밀도" value={dials.density} onChange={(v) => set({ density: v })} options={DENSITIES.map((v) => ({ value: v, label: DENSITY_LABEL[v] }))} />
                </Row>
                <Row label="모션">
                  <Seg label="모션" value={dials.motion} onChange={(v) => set({ motion: v })} options={MOTIONS.map((v) => ({ value: v, label: MOTION_LABEL[v] }))} />
                </Row>
              </Group>

              <Group title="등락색">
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
              </Group>

            <p className="m-0 border-t border-line pt-4 text-[12px] leading-relaxed text-[var(--text-subtle)]">
              값을 돌리면 화면이 바로 바뀌고, 주소창에도 담겨 링크로 공유할 수 있어요. 글자 색은 바탕과의 대비가 4.5:1에 못 미치면 자동으로 고쳐요
              {tokens.fixes.length ? ` (지금 ${tokens.fixes.length}건)` : ""}.
            </p>
    </SideSheet>
  );
}
