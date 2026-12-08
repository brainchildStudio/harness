import { useState } from "react";
import type { KeyboardEvent } from "react";
import { cn } from "@/ui/cn";

const STAR = "M12 2.8l2.75 5.9 6.45.8-4.75 4.4 1.25 6.4L12 17.1l-5.7 3.2 1.25-6.4L2.8 9.5l6.45-.8z";

function Star({ fill }: { fill: number }) {
  const w = Math.max(0, Math.min(1, fill)) * 100;
  return (
    <span className="h-star" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-star-back">
        <path d={STAR} />
      </svg>
      <span className="h-star-clip" style={{ width: `${w}%` }}>
        <svg viewBox="0 0 24 24" className="h-star-front">
          <path d={STAR} />
        </svg>
      </span>
    </span>
  );
}

/**
 * 별점. 읽기용은 소수까지 별을 부분만 채우고, 누르는 쪽은 별 하나가 라디오 하나예요.
 * 같은 별을 다시 누르면 점수가 지워져요. 방향키로 한 점씩 옮겨요.
 */
export function Rating({
  value,
  onChange,
  max = 5,
  label = "별점",
  className,
}: {
  value: number;
  /** 주면 누를 수 있는 별점, 없으면 읽기용 */
  onChange?: (v: number) => void;
  max?: number;
  label?: string;
  className?: string;
}) {
  const [hover, setHover] = useState(0);
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  if (!onChange) {
    return (
      <span className={cn("h-rating", className)} role="img" aria-label={`${label} ${value.toFixed(1)}점, ${max}점 만점`}>
        {stars.map((s) => (
          <Star key={s} fill={value - (s - 1)} />
        ))}
      </span>
    );
  }

  const shown = hover || value;
  const onKey = (e: KeyboardEvent) => {
    const delta: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    const step = delta[e.key] ?? 0;
    if (!step) return;
    e.preventDefault();
    onChange(Math.max(0, Math.min(max, value + step)));
  };

  return (
    <span className={cn("h-rating", className)} role="radiogroup" aria-label={label} onKeyDown={onKey} onMouseLeave={() => setHover(0)}>
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          aria-label={`${s}점`}
          tabIndex={value === s || (value === 0 && s === 1) ? 0 : -1}
          className="h-rating-btn"
          onMouseEnter={() => setHover(s)}
          onClick={() => onChange(value === s ? 0 : s)}
        >
          <Star fill={shown - (s - 1)} />
        </button>
      ))}
    </span>
  );
}
