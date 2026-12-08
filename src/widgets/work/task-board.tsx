import { WidgetHeader, Widget } from "@/motion/widget";
import { cn } from "@/ui/cn";
import { useRef } from "react";
import { usePresets } from "@/motion/presets";
import { useTicker } from "@/motion/live";
import { AnimatedNumber } from "@/motion/animated-number";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Board20Filled, Checkmark16Filled } from "@fluentui/react-icons";

type WorkProps = { index?: number };

type Col = 0 | 1 | 2;
type Card = { id: string; title: string; col: Col; who: number };

const COLS = ["할 일", "진행", "끝"] as const;
const PEOPLE = [
  { name: "하나", tint: "bg-series-1" },
  { name: "도윤", tint: "bg-series-2" },
  { name: "서연", tint: "bg-series-3" },
  { name: "민재", tint: "bg-series-4" },
];
/** 끝난 카드가 새 일감으로 돌아올 때 쓰는 이름. 가짜예요. */
const NEXT_TITLES = ["요금표 개편", "초대 메일 문구", "로그 정리", "모바일 점검", "백업 확인", "표 내보내기"];
const START: Card[] = [
  { id: "a", title: "가입 화면 개편", col: 0, who: 0 },
  { id: "b", title: "결제 오류 수정", col: 1, who: 1 },
  { id: "c", title: "월간 리포트", col: 0, who: 2 },
  { id: "d", title: "알림 설정", col: 1, who: 3 },
  { id: "e", title: "검색 속도", col: 2, who: 0 },
  { id: "f", title: "권한 정리", col: 0, who: 1 },
];
const ORDER = ["b", "a", "d", "e", "c", "f"];

/** 팀 · 2x2. 카드가 할 일에서 진행, 끝으로 저절로 옮겨 가요. 카드를 누르면 담당자가 나와요. */
export function TaskBoardWidget({ index }: WorkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const [cards, setCards] = useState(START);
  const [sel, setSel] = useState<string | null>(null);
  const [n, setN] = useState(0);

  useTicker(
    () => {
      const id = ORDER[n % ORDER.length];
      setCards((cur) =>
        cur.map((c) => {
          if (c.id !== id) return c;
          if (c.col === 2) return { ...c, col: 0, title: NEXT_TITLES[Math.floor(n / ORDER.length + c.who) % NEXT_TITLES.length] };
          return { ...c, col: (c.col + 1) as Col };
        }),
      );
      setN((v) => v + 1);
    },
    2400,
    { ref },
  );

  const done = cards.filter((c) => c.col === 2).length;

  return (
    <Widget size="large" index={index} label="업무 보드">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Board20Filled />}
          tint="series-4"
          title="업무 보드"
          subtitle="디자인 팀 · 이번 주"
          extra={
            <span className="flex items-baseline gap-px whitespace-nowrap">
              <AnimatedNumber value={done} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary tabular">/{cards.length} 끝</span>
            </span>
          }
        />

        <LayoutGroup>
          <motion.div className="mt-3 grid min-h-0 flex-1 grid-cols-3 gap-2" variants={p.reveal.parent} initial={p.reveal.initial} animate={p.reveal.animate}>
            {COLS.map((name, ci) => {
              const list = cards.filter((c) => c.col === ci);
              return (
                <motion.section key={name} variants={p.reveal.child} aria-label={name} className="flex min-w-0 flex-col rounded-2xl p-2 ring-1 ring-line ring-inset">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className={cn("text-xs font-semibold", ci === 2 ? "text-status-positive" : ci === 1 ? "text-accent-text" : "text-secondary")}>{name}</span>
                    <AnimatedNumber value={list.length} className="text-xs font-semibold text-tertiary" />
                  </div>
                  <ul className="m-0 flex min-h-0 flex-1 list-none flex-col gap-2 p-0">
                    {list.map((c) => {
                      const open = sel === c.id;
                      const who = PEOPLE[c.who];
                      return (
                        <motion.li key={c.id} layoutId={`card-${c.id}`} layout="position" transition={p.reorder.transition}>
                          <motion.button
                            type="button"
                            {...p.press}
                            aria-pressed={open}
                            aria-label={`${c.title}, 담당 ${who.name}`}
                            onClick={() => setSel(open ? null : c.id)}
                            className={cn("flex min-h-11 w-full cursor-pointer flex-col justify-center rounded-xl px-2 py-1 text-left ring-1 ring-inset", open ? "bg-accent-soft ring-accent" : "bg-widget-surface ring-line-strong")}
                          >
                            <span className="flex items-center gap-1">
                              {ci === 2 ? <Checkmark16Filled className="shrink-0 text-status-positive" /> : null}
                              <span className={cn("min-w-0 flex-1 text-xs font-medium text-heading", ci === 2 ? "truncate line-through opacity-60" : "line-clamp-2")}>{c.title}</span>
                            </span>
                            <AnimatePresence initial={false}>
                              {open ? (
                                <motion.span key="who" {...p.presence} className="mt-1 flex items-center gap-1 text-xs text-accent-text">
                                  <span className={cn("grid size-4 place-items-center rounded-full text-xs font-semibold text-white", who.tint)} aria-hidden>
                                    {who.name[0]}
                                  </span>
                                  담당 {who.name}
                                </motion.span>
                              ) : null}
                            </AnimatePresence>
                          </motion.button>
                        </motion.li>
                      );
                    })}
                  </ul>
                </motion.section>
              );
            })}
          </motion.div>
        </LayoutGroup>
      </div>
    </Widget>
  );
}
