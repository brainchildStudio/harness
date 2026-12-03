import { cn } from "@/ui/cn";
// 위젯 틀
import { SPAN } from "@/motion/widget";
// 코드 보기 연결
import { InspectContext } from "@/motion/inspect";
import type { Entry } from "@/catalog/types";
import { Suspense, useEffect, useRef, useState, type CSSProperties } from "react";

// 가까워지면 붙이고, 많이 멀어져야 떼요. 두 거리가 달라서 경계에서 붙었다 떨어지기를 되풀이하지 않아요.
const ATTACH_AT = "400px 0px";
const DETACH_AT = "1400px 0px";

/** 화면 근처에 있을 때만 살아 움직이는 위젯. 멀리 있으면 같은 크기의 빈 틀만 둬서 격자가 밀리지 않아요 */
export function LazyWidget({ entry, index, onInspect, style }: { entry: Entry; index: number; onInspect: () => void; style?: CSSProperties }) {
  const cell = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = cell.current;
    if (!node) return;
    const attach = new IntersectionObserver((hits) => hits.some((h) => h.isIntersecting) && setLive(true), { rootMargin: ATTACH_AT });
    const detach = new IntersectionObserver((hits) => hits.every((h) => !h.isIntersecting) && setLive(false), { rootMargin: DETACH_AT });
    attach.observe(node);
    detach.observe(node);
    return () => {
      attach.disconnect();
      detach.disconnect();
    };
  }, []);

  const Body = entry.Component;
  const slot = index % 6;
  const hollow = <div aria-hidden className="rounded-[var(--widget-radius)] bg-widget-surface/50 ring-1 ring-inset ring-widget-ring" />;
  return (
    <div ref={cell} data-widget={entry.id} style={style} className={cn("grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]", SPAN[entry.size])}>
      {live ? (
        <InspectContext.Provider value={onInspect}>
          <Suspense fallback={hollow}>
            <Body index={slot} />
          </Suspense>
        </InspectContext.Provider>
      ) : (
        hollow
      )}
    </div>
  );
}
