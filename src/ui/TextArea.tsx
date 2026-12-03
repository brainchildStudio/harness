import { useId } from "react";

/**
 * 글자 수를 세는 여러 줄 입력. 한도를 넘어도 막지 않고 넘은 만큼을 알려 줘요(붙여넣기가 잘리지 않게).
 * 한도의 90% 부터 경고색이 되고, 그때부터 스크린 리더가 남은 글자 수를 읽어요.
 * text 는 `12/80`, ring 은 차오르는 작은 원이에요.
 */
export function TextArea({
  value,
  onChange,
  label,
  max,
  rows = 3,
  placeholder,
  counter = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  max: number;
  rows?: number;
  placeholder?: string;
  counter?: "text" | "ring";
}) {
  const id = useId();
  const n = [...value].length;
  const left = max - n;
  const state = left < 0 ? "over" : n >= max * 0.9 ? "warn" : "ok";
  const r = 8;
  const c = 2 * Math.PI * r;
  return (
    <div className="h-area" data-state={state}>
      <label htmlFor={id} className="h-area-label">
        {label}
      </label>
      <div className="h-area-box">
        <textarea id={id} rows={rows} className="h-area-input" placeholder={placeholder} value={value} aria-invalid={state === "over" || undefined} aria-describedby={`${id}-n`} onChange={(e) => onChange(e.target.value)} />
        <div className="h-area-foot" id={`${id}-n`}>
          {counter === "ring" ? (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="h-area-ring">
              <circle cx="10" cy="10" r={r} fill="none" strokeWidth="2.5" className="h-area-ring-bg" />
              <circle cx="10" cy="10" r={r} fill="none" strokeWidth="2.5" strokeLinecap="round" className="h-area-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, n / max))} transform="rotate(-90 10 10)" />
            </svg>
          ) : null}
          <span className="h-area-count tabular" aria-live={state === "ok" ? "off" : "polite"}>
            {state === "over" ? `${-left}자 넘었어요` : counter === "ring" ? (state === "warn" ? `${left}자 남음` : "") : `${n}/${max}`}
          </span>
        </div>
      </div>
    </div>
  );
}
