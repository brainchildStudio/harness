import { Code16Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext } from "react";

/** 보여 주기 화면이 위젯마다 감싸 준다. 값이 있으면 위젯 모서리에 코드 보기 단추가 떠요. */
export const InspectContext = createContext<(() => void) | null>(null);

export function InspectBadge({ visible }: { visible: boolean }) {
  const open = useContext(InspectContext);
  if (!open) return null;
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="코드 보기"
          className="hit-44 absolute -top-2 -right-2 z-30 grid size-7 cursor-pointer place-items-center rounded-full bg-[var(--chip-bg)] text-[var(--chip-fg)] shadow-[var(--elev-pop)]"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.4 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 520, damping: 26 }}
        >
          <Code16Regular />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
