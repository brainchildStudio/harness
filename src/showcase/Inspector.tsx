import { Dismiss20Regular } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import type { Entry } from "@/catalog/types";
import { resolveToken } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";

const isColor = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

/** 토큰 보기: 이 칸이 쓰는 토큰을 컴포넌트 → 시맨틱 → 원시 순서로 풀어서 보여 줘요. */
export function Inspector({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const { tokens } = useTokens();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[1000] grid place-items-center bg-black/45 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`${entry.title} 토큰`}
        tabIndex={-1}
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className="sc-panel flex max-h-[90vh] w-full max-w-[560px] flex-col gap-3 overflow-auto p-5 outline-none"
        style={{ background: "var(--surface-raised)" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-[18px] font-bold text-heading">{entry.title}</h2>
            <p className="m-0 mt-1 text-[13px] text-secondary">{entry.description}</p>
          </div>
          <button type="button" className="sc-iconbtn shrink-0" aria-label="닫기" onClick={onClose}>
            <Dismiss20Regular />
          </button>
        </div>
        <div className="text-[13px] font-semibold text-secondary">쓰는 토큰</div>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {entry.tokens.map((name) => {
            const chain = resolveToken(name, tokens);
            if (!chain) return null;
            return (
              <li key={name} className="flex items-center gap-3 rounded-[var(--radius-2)] px-3 py-2 ring-1 ring-inset ring-line">
                {isColor(chain.value) ? <span className="size-6 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: chain.value }} /> : <span className="size-6 shrink-0" aria-hidden />}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-mono text-[12px] text-heading">{chain.links.map((l) => l.name).join("  →  ")}</div>
                  <div className="font-mono text-[12px] text-tertiary">{chain.value}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </motion.div>
  );
}
