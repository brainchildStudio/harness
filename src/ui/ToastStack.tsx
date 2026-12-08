import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckmarkCircle20Filled, Dismiss20Regular, ErrorCircle20Filled, Info20Filled, Warning20Filled } from "@fluentui/react-icons";
import { usePresets } from "@/motion";
import type { NoticeTone } from "@/ui/Notice";

export type ToastItem = { id: number; tone: NoticeTone; message: string; action?: { label: string; onAction: () => void } };

const ICON = {
  info: <Info20Filled />,
  success: <CheckmarkCircle20Filled />,
  warning: <Warning20Filled />,
  error: <ErrorCircle20Filled />,
} as const;

/** 토스트 목록 상태. 최대 max 개만 남기고 오래된 것부터 밀려나요. */
export function useToastStack(max = 3) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const push = useCallback((t: Omit<ToastItem, "id">) => setItems((p) => [...p, { ...t, id: ++seq.current }].slice(-max)), [max]);
  const dismiss = useCallback((id: number) => setItems((p) => p.filter((x) => x.id !== id)), []);
  return { items, push, dismiss };
}

function ToastCard({ item, ms, onDismiss }: { item: ToastItem; ms: number; onDismiss: (id: number) => void }) {
  const p = usePresets();
  const [hold, setHold] = useState(false);
  // 올려 두거나 포커스가 있는 동안은 사라지지 않고, 떠나면 처음부터 다시 세요
  const timer = useRef<number>(0);
  const arm = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onDismiss(item.id), ms);
  }, [item.id, ms, onDismiss]);
  const ref = useCallback(
    (el: HTMLLIElement | null) => {
      if (el) arm();
      else window.clearTimeout(timer.current);
    },
    [arm],
  );
  const stop = () => {
    setHold(true);
    window.clearTimeout(timer.current);
  };
  const go = () => {
    setHold(false);
    arm();
  };
  return (
    <motion.li
      ref={ref}
      layout={p.reorder.layout}
      {...p.presence}
      className="h-toast h-tone"
      data-tone={item.tone}
      data-hold={hold ? "true" : undefined}
      onPointerEnter={stop}
      onPointerLeave={go}
      onFocus={stop}
      onBlur={go}
    >
      <span className="h-toast-icon" aria-hidden>
        {ICON[item.tone]}
      </span>
      <span className="h-toast-msg">{item.message}</span>
      {item.action ? (
        <button type="button" className="h-alert-btn h-alert-action" onClick={item.action.onAction}>
          {item.action.label}
        </button>
      ) : null}
      <button type="button" className="h-alert-btn" aria-label="토스트 닫기" onClick={() => onDismiss(item.id)}>
        <Dismiss20Regular />
      </button>
    </motion.li>
  );
}

/** 칸 안에 쌓이는 토스트. 아래에서 위로 쌓이고, 몇 초 뒤 하나씩 사라져요. */
export function ToastStack({ items, onDismiss, ms = 3600 }: { items: ToastItem[]; onDismiss: (id: number) => void; ms?: number }) {
  return (
    <ol className="h-toasts" aria-live="polite" aria-label="토스트">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((t) => (
          <ToastCard key={t.id} item={t} ms={ms} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </ol>
  );
}
