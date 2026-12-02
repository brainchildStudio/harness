import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { AA_TEXT, contrast, oklchToHex } from "@/tokens/color";
import { nudgeForContrast } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Segment } from "@/ui";
import { cn } from "@/ui/kit/lib/utils";

const CHROMA = 0.15;
const L_MIN = 0.3;
const L_MAX = 0.95;
const GAUGE_MAX = 7;
const ENGINE = ["끄기", "켜기"] as const;

const ratioText = (n: number) => `${n.toFixed(1)}:1`;

function Swatch({ hex }: { hex: string }) {
  return <span aria-hidden className="inline-block size-4 shrink-0 rounded-full ring-1 ring-line-strong" style={{ background: hex }} />;
}

function Live() {
  const { dials, tokens } = useTokens();
  const dark = dials.theme === "dark";
  const { raised, canvas } = tokens.semantic.surface;
  const [l, setL] = useState(dark ? 0.42 : 0.74);
  const [engine, setEngine] = useState<(typeof ENGINE)[number]>("끄기");

  const raw = oklchToHex({ l, c: CHROMA, h: dials.hue });
  const fixed = nudgeForContrast(dials.hue, l, CHROMA, dark ? 1 : -1, [raised, canvas]);
  const rawRatio = Math.min(contrast(raw, raised), contrast(raw, canvas));
  const broken = rawRatio < AA_TEXT;
  const shown = engine === "켜기" ? fixed : raw;
  const shownRatio = Math.min(contrast(shown, raised), contrast(shown, canvas));
  const violations = shownRatio < AA_TEXT ? 1 : 0;
  const pct = Math.min(1, shownRatio / GAUGE_MAX) * 100;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="min-w-0">
        <div className="rounded-[var(--card-radius)] bg-raised p-5 ring-1 ring-line">
          <p className="m-0 text-sm text-secondary">보낼 금액</p>
          <p className="m-0 mt-1 text-heading tabular">
            <span className="num-sm">500,000</span> <span className="text-sm font-semibold">원</span>
          </p>
          <p className="m-0 mt-3 text-base font-semibold" style={{ color: shown }}>
            수수료 0원, 오늘 안에 도착해요
          </p>
          <p className="m-0 mt-1 text-sm" style={{ color: shown }}>
            받는 분 계좌를 한 번 더 확인해 주세요
          </p>
        </div>

        <label className="mt-4 block">
          <span className="flex items-baseline justify-between text-sm font-semibold text-heading">
            글자 밝기
            <span className="font-mono text-xs font-normal text-secondary tabular">L {l.toFixed(2)}</span>
          </span>
          <input
            type="range"
            className="sc-range mt-1"
            min={L_MIN}
            max={L_MAX}
            step={0.01}
            value={l}
            onChange={(e) => setL(Number(e.target.value))}
            aria-valuetext={`밝기 ${l.toFixed(2)}, 대비 ${ratioText(rawRatio)}`}
          />
          <span className="flex justify-between text-xs text-tertiary">
            <span>어둡게</span>
            <span>밝게</span>
          </span>
        </label>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-heading">엔진 보정</span>
          <Segment options={ENGINE} value={engine} onChange={setEngine} label="엔진 보정" />
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-semibold text-secondary">contrast/aa</p>
            <p className="m-0 mt-1 text-heading">
              <AnimatedNumber value={violations} className="num-md" /> <span className="text-sm font-semibold">건</span>
            </p>
          </div>
          <p className={cn("m-0 text-sm font-semibold tabular", violations ? "text-status-negative" : "text-status-positive")}>{violations ? "규칙 위반" : "통과"}</p>
        </div>

        <div className="relative mt-4 h-2 rounded-full bg-line" role="img" aria-label={`대비 ${ratioText(shownRatio)}, 기준 ${ratioText(AA_TEXT)}`}>
          <span className={cn("absolute inset-y-0 left-0 rounded-full transition-all duration-mid", violations ? "bg-status-negative" : "bg-status-positive")} style={{ width: `${pct}%` }} />
          <span className="absolute -top-1 h-4 w-[2px] bg-heading" style={{ left: `${(AA_TEXT / GAUGE_MAX) * 100}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-xs text-secondary tabular">
          <span>지금 {ratioText(shownRatio)}</span>
          <span>기준 {ratioText(AA_TEXT)}</span>
        </div>

        {violations ? (
          <p className="m-0 mt-4 rounded-[var(--radius-2)] p-3 text-sm text-heading ring-1 ring-status-negative ring-inset">
            글자 {raw} 와 바탕 {raised} 의 대비가 {ratioText(rawRatio)} 이에요 (기준 {ratioText(AA_TEXT)}). 글자를 {fixed} 쯤으로 바꾸거나 토큰을 써요.
          </p>
        ) : (
          <p className="m-0 mt-4 rounded-[var(--radius-2)] p-3 text-sm text-heading ring-1 ring-status-positive ring-inset">
            {broken ? `엔진이 ${raw} 를 ${fixed} 로 밀어서 ${ratioText(shownRatio)} 가 됐어요. 색상은 그대로 두고 밝기만 움직였어요.` : `대비 ${ratioText(rawRatio)} 로 기준을 넘어요. 밝기를 더 올리거나 내려 보세요.`}
          </p>
        )}
      </div>
    </div>
  );
}

/** 지금 다이얼에서 엔진이 이미 고친 토큰 목록 (tokens.fixes) */
function Fixes() {
  const { tokens } = useTokens();
  const list = tokens.fixes;
  return (
    <div className="mt-6 border-t border-line pt-5">
      <h4 className="m-0 text-sm font-bold text-heading">
        지금 다이얼에서 엔진이 고친 토큰 <span className="tabular">{list.length}</span>건
      </h4>
      <p className="m-0 mt-1 text-xs text-secondary">위의 다이얼에서 색상이나 테마를 바꾸면 이 목록도 바로 달라져요.</p>
      {list.length === 0 ? (
        <p className="m-0 mt-3 text-sm text-secondary">고친 토큰이 없어요. 처음 값이 모두 기준을 넘어요.</p>
      ) : (
        <ul className="m-0 mt-3 grid list-none gap-2 p-0 sm:grid-cols-2">
          {list.map((f, i) => (
            <li key={`${f.token}-${i}`} className="flex items-center gap-2 rounded-[var(--radius-2)] p-3 ring-1 ring-line">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-heading">{f.token}</span>
              <Swatch hex={f.from} />
              <span aria-hidden className="text-xs text-tertiary">
                →
              </span>
              <Swatch hex={f.to} />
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
