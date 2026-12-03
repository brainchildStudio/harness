import { cn } from "@/ui/cn";
import { Checkmark12Filled, Play16Filled } from "@fluentui/react-icons";

export type ThumbRatio = "1/1" | "4/3" | "16/9" | "3/4";
/** 그림 여섯 종류: 노을, 물결, 블록, 점, 산, 줄무늬 */
export type ThumbArt = 0 | 1 | 2 | 3 | 4 | 5;

const mix = (n: number, pct: number) => `color-mix(in srgb, var(--series-${n}) ${pct}%, var(--surface-raised))`;

/** 도형으로 그린 그림 판. 사진 대신 쓰는 이미지 자리예요 */
function Art({ art, seed }: { art: ThumbArt; seed: number }) {
  const a = (seed % 6) + 1;
  const b = ((seed + 2) % 6) + 1;
  const c = ((seed + 4) % 6) + 1;
  const g = `g${art}-${a}-${b}`;
  return (
    <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className="h-thumb-art" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(a, 38)} />
          <stop offset="1" stopColor={mix(b, 62)} />
        </linearGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${g})`} />
      {art === 0 ? (
        <>
          <circle cx="84" cy="30" r="16" fill={mix(c, 80)} />
          <rect y="54" width="120" height="26" fill={mix(a, 70)} />
        </>
      ) : null}
      {art === 1 ? (
        <>
          <path d="M0 46 Q20 34 40 46 T80 46 T120 46 V80 H0Z" fill={mix(c, 55)} />
          <path d="M0 60 Q20 50 40 60 T80 60 T120 60 V80 H0Z" fill={mix(a, 75)} />
        </>
      ) : null}
      {art === 2 ? (
        <>
          <rect x="14" y="14" width="40" height="52" rx="6" fill={mix(c, 70)} />
          <rect x="62" y="14" width="44" height="24" rx="6" fill={mix(a, 80)} />
          <rect x="62" y="44" width="44" height="22" rx="6" fill={mix(b, 50)} />
        </>
      ) : null}
      {art === 3 ? (
        <>
          {[0, 1, 2, 3, 4].flatMap((r) =>
            [0, 1, 2, 3, 4, 5].map((q) => (
              <circle key={`${r}-${q}`} cx={14 + q * 18 + (r % 2) * 9} cy={12 + r * 14} r={(r + q) % 3 === 0 ? 5 : 3} fill={mix(c, (r + q) % 2 ? 45 : 75)} />
            )),
          )}
        </>
      ) : null}
      {art === 4 ? (
        <>
          <path d="M-6 80 L34 26 L62 62 L84 38 L126 80Z" fill={mix(c, 75)} />
          <path d="M20 80 L58 40 L96 80Z" fill={mix(a, 85)} />
        </>
      ) : null}
      {art === 5 ? (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={-10 + i * 22} y="-10" width="9" height="110" fill={mix(i % 2 ? c : a, 60)} transform="rotate(20 60 40)" />
          ))}
        </>
      ) : null}
    </svg>
  );
}

/**
 * 이미지 자리. 사진 없이 그라데이션과 도형으로 그려요.
 * 비율을 고르고, 영상이면 재생 표시와 길이를, onSelect 를 주면 선택 테두리를 달 수 있어요.
 */
export function Thumb({
  art = 0,
  seed = 0,
  ratio = "4/3",
  play = false,
  duration,
  selected,
  onSelect,
  label,
  className,
}: {
  art?: ThumbArt;
  seed?: number;
  ratio?: ThumbRatio;
  play?: boolean;
  duration?: string;
  /** 주면 누르는 썸네일. 선택 여부를 알려 줘요 */
  selected?: boolean;
  onSelect?: () => void;
  label: string;
  className?: string;
}) {
  const body = (
    <>
      <Art art={art} seed={seed} />
      {play ? (
        <span className="h-thumb-play" aria-hidden="true">
          <Play16Filled />
        </span>
      ) : null}
      {duration ? <span className="h-thumb-time tabular">{duration}</span> : null}
      {onSelect ? (
        <span className="h-thumb-check" data-on={selected} aria-hidden="true">
          {selected ? <Checkmark12Filled /> : null}
        </span>
      ) : null}
    </>
  );
  const common = { className: cn("h-thumb", className), style: { aspectRatio: ratio }, "data-selected": selected || undefined };
  return onSelect ? (
    <button type="button" aria-pressed={!!selected} aria-label={label} onClick={onSelect} {...common}>
      {body}
    </button>
  ) : (
    <div role="img" aria-label={label} {...common}>
      {body}
    </div>
  );
}
