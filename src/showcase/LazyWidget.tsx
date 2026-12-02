import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";
import type { Entry } from "@/catalog/types";
import { InspectContext } from "@/motion/inspect";
import { SPAN } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

/** 화면에 들어오기 400px 전에 붙이고… */
const MOUNT_MARGIN = "400px 0px";
/** …1400px 이상 멀어지면 떼요. 두 값의 틈이 경계에서 붙었다 떨어지는 것을 막아요. */
const KEEP_MARGIN = "1400px 0px";

function useIntersecting(ref: RefObject<Element | null>, rootMargin: string) {
  const [hit, setHit] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHit(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return hit;
}

/** 화면 근처에 있을 때만 살아 있는 위젯. 멀리 있으면 같은 크기의 빈 칸이라 격자가 밀리지 않아요. */
export function LazyWidget({ entry, index, onInspect, style }: { entry: Entry; index: number; onInspect: () => void; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useIntersecting(ref, MOUNT_MARGIN);
  const keep = useIntersecting(ref, KEEP_MARGIN);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (near) setMounted(true);
    else if (!keep) setMounted(false);
  }, [near, keep]);

  return (
    <div ref={ref} className={cn("grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]", SPAN[entry.size])} data-widget={entry.id} style={style}>
      {mounted ? (
        <InspectContext.Provider value={onInspect}>
          <entry.Component index={index % 6} />
        </InspectContext.Provider>
      ) : (
        <div aria-hidden className="rounded-[var(--widget-radius)] bg-widget-surface/50 ring-1 ring-inset ring-widget-ring corner-squircle supports-[corner-shape:squircle]:rounded-[calc(var(--widget-radius)*1.45)]" />
      )}
    </div>
  );
}
