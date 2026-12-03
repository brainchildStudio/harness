import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useMotion } from "@/motion/tokens";
import { cn } from "./cn";

/* 겹치는 층 묶음이 같이 쓰는 바탕: 포커스 옮기기, Esc, 위치 잡기, 포털 */

const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** 눈에 보이는 포커스 후보. fixed 요소는 offsetParent 가 비어서 클라이언트 사각형으로 가려요 */
export function tabbables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter((el) => el.getClientRects().length > 0);
}

/** 열려 있는 층의 순서. Esc 는 맨 위 층만 받아요 */
const openStack: symbol[] = [];

export interface LayerFocusOptions {
  onClose: () => void;
  /** Tab 이 층 안에서만 돈다 */
  trap?: boolean;
  /** 열릴 때 안으로 포커스를 옮긴다 */
  focusIn?: boolean;
  /** 열려 있는 동안 페이지 스크롤을 막는다 */
  lockScroll?: boolean;
  /** true 면 Tab 을 누를 때 층을 닫아요(메뉴) */
  closeOnTab?: boolean;
}

/**
 * 열리면 포커스를 안으로, 닫히면 열기 전 자리로 돌려주고 Esc 로 닫아요.
 * ref 요소는 open 이 true 인 같은 커밋에 있어야 해요.
 */
export function useLayerFocus(open: boolean, ref: RefObject<HTMLElement | null>, opts: LayerFocusOptions): void {
  const latest = useRef(opts);
  useEffect(() => {
    latest.current = opts;
  });
  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const id = Symbol("layer");
    openStack.push(id);
    if (latest.current.focusIn !== false && root) {
      const first = root.querySelector<HTMLElement>("[data-autofocus]") ?? tabbables(root)[0] ?? root;
      first.focus({ preventScroll: true });
    }
    const prevOverflow = document.body.style.overflow;
    if (latest.current.lockScroll) document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (openStack[openStack.length - 1] !== id) return;
      const o = latest.current;
      if (e.key === "Escape") {
        e.preventDefault();
        o.onClose();
        return;
      }
      if (e.key !== "Tab" || !root) return;
      if (o.closeOnTab) {
        o.onClose();
        return;
      }
      if (!o.trap) return;
      const list = tabbables(root);
      if (list.length === 0) {
        e.preventDefault();
        root.focus({ preventScroll: true });
        return;
      }
      const a = list[0];
      const z = list[list.length - 1];
      const now = document.activeElement;
      if (e.shiftKey && (now === a || now === root)) {
        e.preventDefault();
        z.focus({ preventScroll: true });
      } else if (!e.shiftKey && now === z) {
        e.preventDefault();
        a.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      openStack.splice(openStack.indexOf(id), 1);
      document.body.style.overflow = prevOverflow;
      // 다른 곳을 눌러서 닫힌 경우에는 그 자리의 포커스를 빼앗지 않아요
      const now = document.activeElement;
      const lost = !now || now === document.body || (root !== null && root.contains(now));
      if (lost && before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [open, ref]);
}

/** 바깥을 누르면 닫는다. inside 안의 요소를 누른 것은 바깥이 아니에요 */
export function useOutsidePress(open: boolean, inside: Array<RefObject<HTMLElement | null>>, onOutside: () => void): void {
  const latest = useRef(onOutside);
  useEffect(() => {
    latest.current = onOutside;
  });
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (t && inside.some((r) => r.current?.contains(t))) return;
      latest.current();
    };
    document.addEventListener("pointerdown", down, true);
    return () => document.removeEventListener("pointerdown", down, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";
const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** 기준 사각형 옆에 w x h 를 놓을 자리. 모자라면 반대쪽으로 뒤집고, 화면 안으로 눌러 넣어요 */
export function computePosition(a: Box, w: number, h: number, side: Side, align: Align, gap: number, vw: number, vh: number, pad = 8) {
  const room: Record<Side, number> = { top: a.top - pad, bottom: vh - a.bottom - pad, left: a.left - pad, right: vw - a.right - pad };
  const need = (side === "top" || side === "bottom" ? h : w) + gap;
  const s: Side = room[side] < need && room[OPPOSITE[side]] > room[side] ? OPPOSITE[side] : side;
  let x: number;
  let y: number;
  if (s === "top" || s === "bottom") {
    y = s === "bottom" ? a.bottom + gap : a.top - gap - h;
    x = align === "start" ? a.left : align === "end" ? a.right - w : (a.left + a.right) / 2 - w / 2;
  } else {
    x = s === "right" ? a.right + gap : a.left - gap - w;
    y = align === "start" ? a.top : align === "end" ? a.bottom - h : (a.top + a.bottom) / 2 - h / 2;
  }
  x = Math.max(pad, Math.min(x, vw - w - pad));
  y = Math.max(pad, Math.min(y, vh - h - pad));
  return { x, y, side: s };
}

/** 기준: 요소 하나, 또는 화면 좌표 한 점(우클릭 메뉴) */
export type Anchor = HTMLElement | { x: number; y: number } | null;

export interface FloatingProps {
  open: boolean;
  anchor: Anchor;
  onClose: () => void;
  label: string;
  side?: Side;
  align?: Align;
  gap?: number;
  role?: "dialog" | "none";
  /** 열릴 때 포커스를 안으로 */
  focusIn?: boolean;
  trap?: boolean;
  closeOnTab?: boolean;
  /** 바깥 누름으로 닫지 않을 요소(트리거 감싸개) */
  ignore?: RefObject<HTMLElement | null>;
  /** 기준 요소 폭 이상으로 */
  matchWidth?: boolean;
  className?: string;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  children: ReactNode;
}

/** 화면(fixed)에 포털로 띄우는 층. 기준 옆에 붙고, 화면 밖으로 나가면 뒤집혀요 */
export function Floating(props: FloatingProps) {
  const { open, anchor, onClose, label, side = "bottom", align = "start", gap = 8, role = "dialog", focusIn = true, trap = true, closeOnTab, ignore, matchWidth, className, onPointerEnter, onPointerLeave, children } = props;
  const ref = useRef<HTMLDivElement>(null);
  useLayerFocus(open, ref, { onClose, trap, focusIn, closeOnTab });
  useOutsidePress(open, ignore ? [ref, ignore] : [ref], onClose);
  const ax = anchor && !(anchor instanceof HTMLElement) ? anchor.x : 0;
  const ay = anchor && !(anchor instanceof HTMLElement) ? anchor.y : 0;
  const el = anchor instanceof HTMLElement ? anchor : null;

  return createPortal(
    <AnimatePresence>
      {open && anchor ? (
        <FloatPanel key="panel" panelRef={ref} el={el} x={ax} y={ay} side={side} align={align} gap={gap} matchWidth={matchWidth}>
          <div
            role={role === "none" ? undefined : role}
            aria-label={role === "none" ? undefined : label}
            tabIndex={-1}
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            className={cn("h-float-body", className)}
          >
            {children}
          </div>
        </FloatPanel>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

function FloatPanel({ panelRef, el, x, y, side, align, gap, matchWidth, children }: { panelRef: RefObject<HTMLDivElement | null>; el: HTMLElement | null; x: number; y: number; side: Side; align: Align; gap: number; matchWidth?: boolean; children: ReactNode }) {
  const m = useMotion();
  useLayoutEffect(() => {
    const node = panelRef.current;
    if (!node) return;
    const run = () => {
      const r = el ? el.getBoundingClientRect() : { left: x, top: y, right: x, bottom: y, width: 0 };
      if (matchWidth) node.style.minWidth = `${r.width}px`;
      const p = computePosition(r, node.offsetWidth, node.offsetHeight, side, align, gap, window.innerWidth, window.innerHeight);
      node.style.left = `${p.x}px`;
      node.style.top = `${p.y}px`;
      node.dataset.side = p.side;
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(node);
    window.addEventListener("resize", run);
    window.addEventListener("scroll", run, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", run);
      window.removeEventListener("scroll", run, true);
    };
  }, [panelRef, el, x, y, side, align, gap, matchWidth]);
  return (
    <motion.div
      ref={panelRef}
      className="h-float"
      initial={m.off ? false : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={m.spring.enter}
    >
      {children}
    </motion.div>
  );
}
