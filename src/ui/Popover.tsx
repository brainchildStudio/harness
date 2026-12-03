import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Alert20Regular, Checkmark16Regular } from "@fluentui/react-icons";
import { AnimatedNumber } from "@/motion/animated-number";
import { usePresets } from "@/motion/presets";
import { cn } from "./cn";
import { Floating, type Align, type Side } from "./layer-kit";

/** 트리거 버튼에 펼쳐 주는 속성 */
export interface PopoverTriggerProps {
  onClick: () => void;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
  "aria-controls"?: string;
}

export interface PopoverProps {
  trigger: (props: PopoverTriggerProps) => ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  label: string;
  side?: Side;
  align?: Align;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** 트리거 옆에 뜨는 작은 창. 바깥을 누르거나 Esc 로 닫고, 화면 밖으로 나가면 반대쪽으로 뒤집혀요 */
export function Popover({ trigger, children, label, side = "bottom", align = "start", open: openProp, onOpenChange, className }: PopoverProps) {
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const set = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  const wrap = useRef<HTMLSpanElement>(null);
  const id = useId();
  return (
    <>
      <span ref={wrap} className="inline-flex">
        {trigger({ onClick: () => set(!open), "aria-haspopup": "dialog", "aria-expanded": open, "aria-controls": open ? id : undefined })}
      </span>
      <Floating open={open} anchor={wrap.current} onClose={() => set(false)} label={label} side={side} align={align} ignore={wrap} className={cn("h-fbox", className)}>
        <div id={id}>{typeof children === "function" ? children(() => set(false)) : children}</div>
      </Floating>
    </>
  );
}

export interface HoverCardProps {
  /** 올리거나 포커스하면 카드가 떠요. 포커스를 받는 요소(버튼, 링크)를 넣어요 */
  children: ReactNode;
  card: ReactNode;
  label: string;
  side?: Side;
  align?: Align;
  delay?: number;
}

/** 올리면 뜨는 카드. 키보드는 포커스로, 터치는 눌러서 열고 닫아요 */
export function HoverCard({ children, card, label, side = "bottom", align = "start", delay = 160 }: HoverCardProps) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>(0);
  const mouse = useRef(true);
  const later = (v: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(v), v ? delay : 120);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <>
      <span
        ref={wrap}
        className="inline-flex"
        onPointerEnter={(e) => {
          mouse.current = e.pointerType === "mouse";
          if (mouse.current) later(true);
        }}
        onPointerLeave={() => mouse.current && later(false)}
        onFocus={() => later(true)}
        onBlur={() => later(false)}
        onClick={() => !mouse.current && setOpen((v) => !v)}
      >
        {children}
      </span>
      <Floating
        open={open}
        anchor={wrap.current}
        onClose={() => setOpen(false)}
        label={label}
        side={side}
        align={align}
        focusIn={false}
        trap={false}
        ignore={wrap}
        className="h-fbox"
        onPointerEnter={() => window.clearTimeout(timer.current)}
        onPointerLeave={() => later(false)}
      >
        {card}
      </Floating>
    </>
  );
}

/* ---------------- 알림 ---------------- */

export interface NoticeItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export interface NotificationBellProps {
  items: NoticeItem[];
  onRead: (id: string) => void;
  onReadAll: () => void;
  label?: string;
}

/** 종 아이콘. 읽지 않은 개수가 배지로 붙고, 항목을 누르면 읽음 처리돼요 */
export function NotificationBell({ items, onRead, onReadAll, label = "알림" }: NotificationBellProps) {
  const unread = items.filter((n) => !n.read).length;
  const p = usePresets();
  return (
    <Popover
      label={label}
      align="end"
      className="h-notice"
      trigger={(t) => (
        <button {...t} type="button" aria-label={unread ? `${label}, 읽지 않음 ${unread}개` : label} className="relative grid size-11 cursor-pointer place-items-center rounded-full text-[18px] text-heading ring-1 ring-line ring-inset">
          <Alert20Regular />
          <AnimatePresence>
            {unread > 0 ? (
              <motion.span key="b" {...p.presence} className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-status-negative px-1 text-[12px] leading-none font-semibold text-accent-on">
                <AnimatedNumber value={unread} />
              </motion.span>
            ) : null}
          </AnimatePresence>
        </button>
      )}
    >
      <div className="flex items-center gap-2 px-4 pt-1">
        <h3 className="min-w-0 flex-1 text-[14px] font-semibold text-heading">
          {label}
        </h3>
        <button
          type="button"
          disabled={unread === 0}
          onClick={onReadAll}
          className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-full px-2 text-[12px] font-semibold text-accent-text disabled:cursor-default disabled:text-tertiary"
        >
          <Checkmark16Regular />
          모두 읽음
        </button>
      </div>
      {items.length === 0 ? (
        <p className="px-4 pb-4 text-[14px] text-secondary">새 알림이 없어요</p>
      ) : (
        <ul className="m-0 max-h-[288px] list-none overflow-y-auto p-0">
          {items.map((n) => (
            <li key={n.id}>
              <button type="button" onClick={() => onRead(n.id)} className="flex min-h-11 w-full cursor-pointer items-start gap-3 border-t border-line px-4 py-3 text-left" aria-label={`${n.title}${n.read ? "" : ", 읽지 않음"}`}>
                <span aria-hidden className={cn("mt-2 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-accent")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-[14px]", n.read ? "text-secondary" : "font-semibold text-heading")}>{n.title}</span>
                  <span className="block truncate text-[12px] text-tertiary">{n.body}</span>
                </span>
                <span className="shrink-0 text-[12px] text-tertiary tabular">{n.time}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Popover>
  );
}
