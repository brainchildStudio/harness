// 위젯 상세와 같은 자리에 붙는 시트. 다이얼 옆에서 문구를 말투별 세 안으로 다듬어 보여 줘요(목업)
import { useState, useId } from "react";
import { Copy16Regular, Checkmark16Regular } from "@fluentui/react-icons";
import { Button } from "@/ui";
import { cn } from "@/ui/cn";
import type { DialMode } from "./dialView";
import { OPTION_LABELS, TONES, polish, type PolishResult, type ToneId } from "./polish";
import { SideSheet } from "./SideSheet";

function Option({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setDone(true);
    window.setTimeout(() => setDone(false), 1400);
  };
  return (
    <li className="flex items-start gap-2 rounded-[var(--radius-2)] py-3 pl-4 pr-1 ring-1 ring-inset ring-line">
      <div className="min-w-0 flex-1">
        <div className="text-[12px] text-[var(--text-subtle)]">{label}</div>
        <p className="m-0 mt-1 text-[16px] leading-relaxed text-[var(--text-default)]">{text}</p>
      </div>
      <button type="button" aria-label={done ? `${label} 복사됨` : `${label} 복사`} onClick={copy} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 text-[12px] text-[var(--text-subtle)] transition-colors hover:bg-accent-soft hover:text-[var(--text-default)]">
        {done ? <Checkmark16Regular style={{ color: "var(--status-positive)" }} /> : <Copy16Regular />}
        <span>{done ? "복사됨" : "복사"}</span>
      </button>
    </li>
  );
}

export function PolishPanel({ at, onClose }: { at: DialMode | "sheet"; onClose: () => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [tone, setTone] = useState<ToneId>("screen");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PolishResult | null>(null);
  const [failed, setFailed] = useState(false);

  const run = async () => {
    setBusy(true);
    setFailed(false);
    try {
      setResult(await polish(text, tone));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SideSheet at={at} id="polish-panel" label="문구 다듬기" title="문구 다듬기" onClose={onClose}>
      <div className="flex flex-col gap-4 pt-4">
        <p className="m-0 text-[14px] leading-relaxed text-[var(--text-muted)]">문구를 넣고 말투를 고르면 세 가지 안으로 다듬어요. 아직 연결 전이라 말투별 예시 결과가 나와요.</p>

        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="text-[14px] font-semibold text-[var(--text-default)]">
            다듬을 문구
          </label>
          <textarea
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={TONES.find((t) => t.id === tone)!.sample}
            className="w-full resize-y rounded-[var(--radius-2)] border-0 bg-transparent p-3 text-[16px] leading-relaxed text-[var(--text-default)] ring-1 ring-inset ring-line placeholder:text-[var(--text-subtle)] focus:outline-none focus:ring-2 focus:ring-accent-text"
          />
          <button type="button" onClick={() => setText(TONES.find((t) => t.id === tone)!.sample)} className="min-h-11 cursor-pointer self-start rounded-md border-0 bg-transparent px-2 text-[14px] text-accent-text hover:bg-accent-soft">
            예시 넣기
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[14px] font-semibold text-[var(--text-default)]">말투</span>
          <div role="radiogroup" aria-label="말투" className="grid grid-cols-2 gap-2">
            {TONES.map((t) => {
              const on = tone === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setTone(t.id)}
                  className={cn("min-h-11 cursor-pointer rounded-full border-0 px-3 text-[14px] font-semibold ring-1 ring-inset transition-colors duration-mid", on ? "bg-accent-soft text-accent-text ring-accent-soft" : "bg-transparent text-[var(--text-default)] ring-line hover:bg-[color-mix(in_oklab,var(--text-default)_6%,transparent)]")}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <Button block disabled={!text.trim() || busy} onClick={run}>
          {busy ? "다듬는 중" : "다듬기"}
        </Button>

        <div aria-live="polite" className="flex flex-col gap-3">
          {failed ? <p className="m-0 text-[14px] text-[var(--text-subtle)]">다듬지 못했어요. 다시 해 주세요</p> : null}
          {result ? (
            <>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {result.options.map((o, i) => (
                  <Option key={OPTION_LABELS[i]} label={OPTION_LABELS[i]} text={o} />
                ))}
              </ul>
              <p className="m-0 text-[14px] text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--text-default)]">고친 점</span> {result.note}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </SideSheet>
  );
}
