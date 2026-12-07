import { useMemo, useState, type CSSProperties } from "react";
import { AA_TEXT, contrast, oklchToHex } from "@/tokens/color";
import { nudgeForContrast } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Segment } from "@/ui";
import { cn } from "@/ui/cn";

const CHROMA = 0.15;
const L_MIN = 0.3;
const L_MAX = 0.95;
const GAUGE_MAX = 7;
const ENGINE = ["끄기", "켜기"] as const;
const STOPS = 14;
/** 슬라이더 손잡이 너비. 띠 위의 표시를 손잡이 중심과 맞출 때 써요 */
const THUMB = 22;

const ratioText = (n: number) => `${n.toFixed(1)}:1`;
const at = (t: number) => `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${t})`;

function Swatch({ hex }: { hex: string }) {
  return <span aria-hidden className="inline-block size-4 shrink-0 rounded-full ring-1 ring-line-strong" style={{ background: hex }} />;
}

function Live() {
  const { dials, tokens } = useTokens();
  const dark = dials.theme === "dark";
  const { raised, canvas } = tokens.semantic.surface;
  const [l, setL] = useState(dark ? 0.42 : 0.74);
  const [engine, setEngine] = useState<(typeof ENGINE)[number]>("끄기");

  const ratioAt = (v: number) => {
    const hex = oklchToHex({ l: v, c: CHROMA, h: dials.hue });
    return Math.min(contrast(hex, raised), contrast(hex, canvas));
  };
  const raw = oklchToHex({ l, c: CHROMA, h: dials.hue });
  const fixed = nudgeForContrast(dials.hue, l, CHROMA, dark ? 1 : -1, [raised, canvas]);
  const rawRatio = ratioAt(l);
  const broken = rawRatio < AA_TEXT;
  const shown = engine === "켜기" ? fixed : raw;
  const shownRatio = Math.min(contrast(shown, raised), contrast(shown, canvas));
  const violations = shownRatio < AA_TEXT ? 1 : 0;
  const pct = Math.min(1, shownRatio / GAUGE_MAX) * 100;

  // 밝기 띠와 기준에 못 미치는 구간. 색상과 바탕이 바뀔 때만 다시 계산해요
  const { ramp, zone } = useMemo(() => {
    const hexAt = (v: number) => oklchToHex({ l: v, c: CHROMA, h: dials.hue });
    const stops = Array.from({ length: STOPS + 1 }, (_, i) => hexAt(L_MIN + ((L_MAX - L_MIN) * i) / STOPS));
    let from = -1;
    let to = -1;
    for (let i = 0; i <= 130; i++) {
      const v = L_MIN + ((L_MAX - L_MIN) * i) / 130;
      const hex = hexAt(v);
      if (Math.min(contrast(hex, raised), contrast(hex, canvas)) < AA_TEXT) {
        if (from < 0) from = i / 130;
        to = i / 130;
      }
    }
    return { ramp: `linear-gradient(90deg, ${stops.join(", ")})`, zone: from < 0 ? null : { from, to } };
  }, [dials.hue, raised, canvas]);

  return (
    <div>
      <div className="grid gap-8 @4xl:grid-cols-2 @4xl:gap-12">
        {/* 견본: 실제 화면에 놓였을 때의 글자 */}
        <div className="min-w-0">
          <p className="sc-eyebrow">견본</p>
          <div className="mt-3 rounded-[var(--card-radius)] bg-raised p-6 ring-1 ring-line">
            <p className="m-0 text-base text-secondary">보낼 금액</p>
            <p className="m-0 mt-1 text-heading tabular">
              <span className="num-md">500,000</span> <span className="text-base font-semibold">원</span>
            </p>
            <p className="m-0 mt-5 text-[18px] font-semibold" style={{ color: shown }}>
              수수료 0원, 오늘 안에 도착해요
            </p>
            <p className="m-0 mt-1 text-base" style={{ color: shown }}>
              받는 분 계좌를 한 번 더 확인해 주세요
            </p>
          </div>
          <p className="m-0 mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-secondary tabular">
            <Swatch hex={shown} /> 글자 {shown}
            <span aria-hidden className="text-tertiary">
              /
            </span>
            <Swatch hex={raised} /> 바탕 {raised}
          </p>
        </div>

        {/* 계기: 지금 대비와 규칙의 판정 */}
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <p className="sc-eyebrow">contrast/aa</p>
            <p className={cn("m-0 flex items-center gap-2 text-base font-semibold", violations ? "text-status-negative" : "text-status-positive")} aria-live="polite">
              <span aria-hidden className={cn("size-2 rounded-full", violations ? "bg-status-negative" : "bg-status-positive")} />
              {violations ? "규칙 위반 1건" : "통과"}
            </p>
          </div>
          <p className="m-0 mt-3 flex items-baseline gap-3 text-heading">
            <span className={cn("text-[36px] leading-none font-bold tracking-[-0.03em] tabular", violations && "text-status-negative")}>{ratioText(shownRatio)}</span>
            <span className="text-base text-secondary tabular">기준 {ratioText(AA_TEXT)}</span>
          </p>

          <div className="relative mt-5 h-2 rounded-full bg-line" role="img" aria-label={`대비 ${ratioText(shownRatio)}, 기준 ${ratioText(AA_TEXT)}`}>
            <span className={cn("absolute inset-y-0 left-0 rounded-full transition-all duration-mid", violations ? "bg-status-negative" : "bg-status-positive")} style={{ width: `${pct}%` }} />
            <span className="absolute -top-1 h-4 w-[2px] bg-heading" style={{ left: `${(AA_TEXT / GAUGE_MAX) * 100}%` }} />
          </div>

          {violations ? (
            <p className="m-0 mt-5 border-l-2 border-status-negative pl-3 text-base text-heading">
              글자 {raw} 와 바탕 {raised} 의 대비가 {ratioText(rawRatio)} 이에요 (기준 {ratioText(AA_TEXT)}). 글자를 {fixed} 쯤으로 바꾸거나 토큰을 써요.
            </p>
          ) : (
            <p className="m-0 mt-5 border-l-2 border-status-positive pl-3 text-base text-heading">
              {broken ? `엔진이 ${raw} 를 ${fixed} 로 밀어서 ${ratioText(shownRatio)} 가 됐어요. 색상은 그대로 두고 밝기만 움직였어요.` : `대비 ${ratioText(rawRatio)} 로 기준을 넘어요. 밝기를 더 올리거나 내려 보세요.`}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3">
            <span className="text-base font-semibold text-heading">엔진 보정</span>
            <Segment options={ENGINE} value={engine} onChange={setEngine} label="엔진 보정" />
          </div>
        </div>
      </div>

      {/* 밝기 띠가 곧 슬라이더예요. 빗금 구간에 들어가면 규칙이 깨져요 */}
      <label className="mt-10 block">
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-base font-semibold text-heading">글자 밝기</span>
          <span className="font-mono text-xs text-secondary tabular">L {l.toFixed(2)}</span>
        </span>
        <span className="relative mt-2 block h-11">
          <span aria-hidden className="absolute inset-0 rounded-[var(--radius-2)] ring-1 ring-line-strong ring-inset" style={{ background: ramp }} />
          {zone ? <span aria-hidden className="hx-hatch absolute inset-y-0 rounded-[var(--radius-2)]" style={{ left: at(zone.from), right: `calc(100% - ${at(zone.to)})` }} /> : null}
          <input
            type="range"
            className="sc-range absolute inset-0"
            style={{ "--_track": "transparent" } as CSSProperties}
            min={L_MIN}
            max={L_MAX}
            step={0.01}
            value={l}
            onChange={(e) => setL(Number(e.target.value))}
            aria-valuetext={`밝기 ${l.toFixed(2)}, 대비 ${ratioText(rawRatio)}`}
          />
        </span>
        <span className="mt-2 flex justify-between gap-3 text-xs text-tertiary">
          <span>어둡게</span>
          {zone ? <span className="font-semibold text-status-negative">빗금 구간은 기준 {ratioText(AA_TEXT)} 에 못 미쳐요</span> : <span>이 색상은 모든 밝기가 기준을 넘어요</span>}
          <span>밝게</span>
        </span>
      </label>
    </div>
  );
}

/** 지금 다이얼에서 엔진이 이미 고친 토큰 목록 (tokens.fixes) */
function Fixes() {
  const { tokens } = useTokens();
  const list = tokens.fixes;
  return (
    <div className="mt-10 border-t border-line pt-6">
      <div className="grid gap-x-12 gap-y-1 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)] @4xl:items-baseline">
        <h3 className="m-0 text-lg font-bold text-heading">
          지금 다이얼에서 엔진이 고친 토큰 <span className="tabular">{list.length}</span>건
        </h3>
        <p className="m-0 text-xs text-secondary">다이얼에서 색상이나 테마를 바꾸면 이 목록도 바로 달라져요.</p>
      </div>
      {list.length === 0 ? (
        <p className="m-0 mt-3 text-base text-secondary">고친 토큰이 없어요. 처음 값이 모두 기준을 넘어요.</p>
      ) : (
        <ul className="m-0 mt-4 grid list-none gap-x-12 p-0 @2xl:grid-cols-2">
          {list.map((f, i) => (
            <li key={`${f.token}-${i}`} className="flex items-center gap-2 border-t border-line py-3">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-heading">{f.token}</span>
              <Swatch hex={f.from} />
              <span className="hidden font-mono text-xs text-tertiary @md:inline">{f.from}</span>
              <span aria-hidden className="text-xs text-tertiary">
                →
              </span>
              <Swatch hex={f.to} />
              <span className="hidden font-mono text-xs text-heading @md:inline">{f.to}</span>
              <span className="sr-only">
                {f.from} 에서 {f.to} 로
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LiveContrast() {
  const { dials } = useTokens();
  return (
    <div>
      <Live key={dials.theme} />
      <Fixes />
    </div>
  );
}
