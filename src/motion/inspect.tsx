import { createContext, useContext } from "react";
// 코드 보기 아이콘
import { Code16Regular } from "@fluentui/react-icons";
// 움직임
import { motion, AnimatePresence } from "motion/react";

/** 보여 주기 화면이 위젯마다 감싸 준다. 값이 있으면 위젯 모서리에 코드 보기 단추가 떠요. */
export const InspectContext = createContext<null | (() => void)>(null);

// 마우스가 없는 기기(폰·태블릿)는 올려 볼 수 없으니 단추를 늘 띄워요
const NO_HOVER = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

export function InspectBadge(props: { visible: boolean }) {
  const visible = props.visible || NO_HOVER;
  const open = useContext(InspectContext);
  if (!open) return null;
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="코드 보기"
          className="hit-44 absolute -right-2 -top-2 z-30 size-7 cursor-pointer grid place-items-center rounded-full bg-[var(--chip-bg)] text-[var(--chip-fg)] shadow-[var(--elev-pop)]"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          exit={{ scale: 0.7, opacity: 0 }}
          initial={{ scale: 0.6, opacity: 0.1 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 480, damping: 28 }}
        >
          <Code16Regular />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
