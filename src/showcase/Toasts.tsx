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
            initial={{ y: 12, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 8, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 420 }}
            className="rounded-full bg-[var(--surface-inverse)] px-4 py-3 text-[14px] font-medium text-[var(--text-inverse)] shadow-[var(--elev-pop)]"
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
