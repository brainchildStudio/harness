import { AnimatePresence, motion } from "motion/react";
import { useTokens } from "@/tokens/useTokens";

export function Toasts() {
  const { toasts } = useTokens();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[1100] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="rounded-full bg-[var(--surface-inverse)] px-4 py-3 text-[14px] font-medium text-[var(--text-inverse)] shadow-[var(--elev-pop)]"
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
