import { AnimatePresence, motion, useDragControls, type HTMLMotionProps, type PanInfo } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Dismiss20Regular } from "@fluentui/react-icons";
import { useMotion } from "@/motion/tokens";
import { Button } from "./Button";
import { useLayerFocus } from "./layer-kit";

/* 시트, 다이얼로그, 서랍, 팔레트가 같이 쓰는 모달 층.
 * contained 면 가장 가까운 position 조상 안에 가두고, 아니면 화면 전체(fixed)에 포털로 띄워요. */

export type ModalKind = "sheet" | "dialog" | "drawer" | "palette";

export interface ModalLayerProps {
  open: boolean;
  onClose: () => void;
  kind: ModalKind;
  /** 데모 칸 같은 조상 안에 가둔다. 기본은 화면 전체 */
  contained?: boolean;
  side?: "left" | "right";
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  role?: "dialog" | "alertdialog";
  panelProps?: HTMLMotionProps<"div">;
  children: ReactNode;
}

export function ModalLayer({ open, onClose, kind, contained = false, side = "right", label, labelledBy, describedBy, role = "dialog", panelProps, children }: ModalLayerProps) {
  const m = useMotion();
  const panel = useRef<HTMLDivElement>(null);
  useLayerFocus(open, panel, { onClose, trap: true, lockScroll: !contained });

  const from =
    kind === "sheet" ? { y: "100%" } : kind === "drawer" ? { x: side === "right" ? "100%" : "-100%" } : kind === "palette" ? { opacity: 0, y: -12, scale: 0.98 } : { opacity: 0, scale: 0.94, y: 8 };
  const to = { x: 0, y: 0, scale: 1, opacity: 1 };

  const tree = (
    <AnimatePresence>
      {open ? (
        <div key="layer" className="h-layer" data-kind={kind} data-side={side} data-contained={contained ? "true" : undefined}>
          <motion.div
            className="h-scrim"
            aria-hidden
            variants={{ out: { opacity: 0 }, in: { opacity: 1 } }}
            initial={m.off ? false : "out"}
            animate="in"
            exit="out"
            transition={{ duration: m.d2, ease: m.ease }}
            onClick={onClose}
          />
          <motion.div
            {...panelProps}
            ref={panel}
            role={role}
            aria-modal="true"
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            tabIndex={-1}
            className="h-panel"
            data-kind={kind}
            data-side={side}
            initial={m.off ? false : from}
            animate={to}
            exit={from}
            transition={m.spring.enter}
          >
            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
  return contained ? tree : createPortal(tree, document.body);
}

/* ---------------- 바텀시트 ---------------- */

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  contained?: boolean;
  children: ReactNode;
}

/** 아래에서 올라오는 시트. 손잡이를 끌어 내리면 닫혀요(Esc, 닫기 버튼도 돼요) */
export function BottomSheet({ open, onClose, title, contained, children }: BottomSheetProps) {
  const id = useId();
  const controls = useDragControls();
  const end = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (info.offset.y > 80 || info.velocity.y > 500) onClose();
  };
  return (
    <ModalLayer
      open={open}
      onClose={onClose}
      kind="sheet"
      contained={contained}
      labelledBy={id}
      panelProps={{ drag: "y", dragControls: controls, dragListener: false, dragSnapToOrigin: true, dragConstraints: { top: 0 }, dragElastic: { top: 0, bottom: 0.6 }, onDragEnd: end }}
    >
      <div className="h-sheet-grab" onPointerDown={(e) => controls.start(e)} aria-hidden>
        <span className="h-sheet-bar" />
      </div>
      <div className="flex items-center gap-2 px-4 pb-2">
        <h2 id={id} className="min-w-0 flex-1 truncate text-[16px] font-semibold text-heading">
          {title}
        </h2>
        <button type="button" aria-label="닫기" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-secondary hover:text-heading" onClick={onClose}>
          <Dismiss20Regular />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
    </ModalLayer>
  );
}

/* ---------------- 다이얼로그 ---------------- */

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** 비우면 확인 버튼 없이 닫기만 있는 안내창 */
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  /** danger 면 확인이 붉고, 처음 포커스는 취소에 가요 */
  tone?: "default" | "danger";
  contained?: boolean;
  children?: ReactNode;
}

/** 가운데 뜨는 확인창. 확인과 취소가 한 줄에 있어요 */
export function Dialog({ open, onClose, title, description, confirmLabel, cancelLabel = "취소", onConfirm, tone = "default", contained, children }: DialogProps) {
  const id = useId();
  const danger = tone === "danger";
  return (
    <ModalLayer open={open} onClose={onClose} kind="dialog" contained={contained} role={danger ? "alertdialog" : "dialog"} labelledBy={`${id}-t`} describedBy={description ? `${id}-d` : undefined}>
      <div className="h-dialog-body">
        <h2 id={`${id}-t`} className="text-[16px] font-semibold text-heading">
          {title}
        </h2>
        {description ? (
          <p id={`${id}-d`} className="mt-1 text-[14px] text-secondary">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-3">{children}</div> : null}
      </div>
      <div className="h-dialog-actions">
        <Button variant="weak" onClick={onClose} data-autofocus={danger || !confirmLabel ? "" : undefined}>
          {confirmLabel ? cancelLabel : "닫기"}
        </Button>
        {confirmLabel ? (
          <Button
            variant={danger ? "danger" : "primary"}
            data-autofocus={danger ? undefined : ""}
            onClick={() => {
              onConfirm?.();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        ) : null}
      </div>
    </ModalLayer>
  );
}

/* ---------------- 서랍 ---------------- */

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "left" | "right";
  contained?: boolean;
  children: ReactNode;
}

/** 옆에서 나오는 서랍. 제목 줄 아래가 스크롤돼요 */
export function Drawer({ open, onClose, title, side = "right", contained, children }: DrawerProps) {
  const id = useId();
  return (
    <ModalLayer open={open} onClose={onClose} kind="drawer" side={side} contained={contained} labelledBy={id}>
      <div className="flex items-center gap-2 border-b border-line px-4 py-1">
        <h2 id={id} className="min-w-0 flex-1 truncate text-[16px] font-semibold text-heading">
          {title}
        </h2>
        <button type="button" aria-label="닫기" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-secondary hover:text-heading" onClick={onClose}>
          <Dismiss20Regular />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
    </ModalLayer>
  );
}
