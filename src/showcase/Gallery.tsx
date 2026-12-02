import { motion } from "motion/react";
import type { CSSProperties } from "react";
import type { Entry } from "@/catalog/types";
import { cn } from "@/ui/kit/lib/utils";
import { LazyWidget } from "./LazyWidget";

const EASE = [0.16, 1, 0.3, 1] as const;

/** 전체 보기: 면적 합이 4의 배수라 4열 격자가 빈틈없이 찬다. 좁으면 2열로 알아서 쌓아요. */
export function Bento({ entries, onInspect }: { entries: Entry[]; onInspect: (e: Entry) => void }) {
  return (
    <div className="shelf-grid mt-8">
      <div className="bento">
        {entries.map((e, i) => (
          <LazyWidget key={e.id} entry={e} index={i} onInspect={() => onInspect(e)} style={e.place ? ({ "--c": e.place[0], "--r": e.place[1] } as CSSProperties) : undefined} />
        ))}
      </div>
    </div>
  );
}

/** 한 분류 보기: 위젯 아래에 이름을 달아요. */
export function Shelf({ name, entries, onInspect }: { name: string; entries: Entry[]; onInspect: (e: Entry) => void }) {
  return (
    <section className="shelf-grid mt-10">
      <motion.h2
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="m-0 mb-5 flex items-baseline gap-2.5 text-[15px] font-semibold text-heading"
      >
        {name}
        <span className="text-[12px] font-normal tabular text-tertiary">{entries.length}</span>
      </motion.h2>
      <div className="gallery">
        {entries.map((entry, i) => {
          const wide = entry.size !== "small";
          return (
            <div key={entry.id} className={cn("relative", wide ? "col-span-2" : "col-span-1")} style={{ gridRow: `span ${entry.size === "large" || entry.size === "xlarge" ? 2 : 1}` }}>
              <div className={cn("gallery-box", wide ? "grid-cols-2" : "grid-cols-1")}>
                <LazyWidget entry={entry} index={i} onInspect={() => onInspect(entry)} />
              </div>
              <button type="button" onClick={() => onInspect(entry)} className="absolute inset-x-0 top-full mt-3 block min-h-11 cursor-pointer px-1 text-center">
                <span className="block text-[14px] font-medium text-heading">{entry.title}</span>
                <span className="mt-0.5 block text-[12px] text-tertiary">{entry.description}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
