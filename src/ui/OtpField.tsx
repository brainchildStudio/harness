import { motion } from "motion/react";
import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { useMotion } from "@/motion";

/**
 * 인증번호 칸. 숫자를 치면 다음 칸으로 가고, Backspace 는 앞 칸으로 돌아가요.
 * 붙여넣기는 한 번에 나눠 담고, 방향키로 칸을 옮길 수 있어요. value 는 지금까지 친 숫자 문자열이에요.
 */
export function OtpField({
  value,
  onChange,
  length = 6,
  invalid,
  disabled,
  label = "인증번호",
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  label?: string;
}) {
  const cells = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => {
    const el = cells.current[Math.max(0, Math.min(length - 1, i))];
    el?.focus();
    el?.select();
  };
  const put = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    const next = value.split("");
    const start = Math.min(i, next.length);
    for (let k = 0; k < digits.length && start + k < length; k++) next[start + k] = digits[k];
    onChange(next.join(""));
    focus(start + digits.length);
  };
  const key = (e: KeyboardEvent, i: number) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const t = i < value.length ? i : i - 1;
      if (t < 0) return;
      onChange(value.slice(0, t) + value.slice(t + 1));
      focus(t);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    }
  };
  const paste = (e: ClipboardEvent, i: number) => {
    e.preventDefault();
    put(i, e.clipboardData.getData("text"));
  };
  return (
    <div role="group" aria-label={label} className="h-otp" data-invalid={invalid ? "true" : undefined}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            cells.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`${label} ${i + 1}번째 자리`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className="h-otp-cell"
          data-filled={value[i] ? "true" : undefined}
          value={value[i] ?? ""}
          onChange={(e) => put(i, e.target.value)}
          onKeyDown={(e) => key(e, i)}
          onPaste={(e) => paste(e, i)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/**
 * 남은 시간. 시간이 줄수록 막대가 줄고, 30초 아래로 내려가면 경고색이 돼요.
 * 시간이 다 되면 안내 문구로 바뀌어요. 숫자를 세는 일은 쓰는 쪽이 해요.
 */
export function OtpTimer({ remaining, total }: { remaining: number; total: number }) {
  const m = useMotion();
  const done = remaining <= 0;
  const hot = remaining <= 30;
  return (
    <div className="h-timer" data-hot={hot ? "true" : undefined} data-done={done ? "true" : undefined}>
      <div className="h-timer-row">
        <span className="h-timer-cap">{done ? "입력 시간이 지났어요" : "남은 시간"}</span>
        <span className="h-timer-num tabular" role="timer" aria-label={`남은 시간 ${mmss(Math.max(0, remaining))}`}>
          {mmss(Math.max(0, remaining))}
        </span>
      </div>
      <div className="h-timer-track" aria-hidden>
        <motion.div className="h-timer-fill" initial={false} animate={{ width: `${Math.max(0, remaining / total) * 100}%` }} transition={m.off ? { duration: 0 } : { duration: 1, ease: "linear" }} />
      </div>
    </div>
  );
}
