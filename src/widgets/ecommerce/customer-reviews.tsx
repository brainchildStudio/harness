import {
  ArrowReply16Filled,
  Checkmark16Filled,
  Star16Filled,
  Star16Regular,
  Star20Filled,
} from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { MemojiAvatar } from "@/ui/kit/lib/memoji";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";
import { Button } from "@/ui/kit/ui/button";

/** Star counts over the last 30 days, 5★ first. */
const DIST = [964, 182, 52, 22, 28];
const TOTAL = DIST.reduce((s, n) => s + n, 0);
const AVERAGE = DIST.reduce((s, n, i) => s + n * (5 - i), 0) / TOTAL;

type Review = {
  id: string;
  name: string;
  stars: number;
  product: string;
  when: string;
  text: string;
  /** Low ratings wait for a reply from the shop. */
  needsReply?: boolean;
};
const REVIEWS: Review[] = [
  {
    id: "r1",
    name: "김서연",
    stars: 5,
    product: "핸드드립 커피 세트",
    when: "2시간 전",
    text: "주방이 카페 같아졌어요. 주전자가 천천히 고르게 따라지고 필터도 딱 맞아요.",
  },
  {
    id: "r6",
    name: "박도현",
    stars: 1,
    product: "노이즈캔슬링 헤드폰",
    when: "3시간 전",
    text: "2주 만에 왼쪽 귀에서 지직 소리가 나요. 금요일 여행 전에 교환받고 싶어요.",
    needsReply: true,
  },
  {
    id: "r2",
    name: "이준호",
    stars: 4,
    product: "아치 데스크 램프",
    when: "5시간 전",
    text: "불빛이 따뜻하고 받침이 튼튼해요. 선이 조금만 더 길면 좋겠지만 또 살 거예요.",
  },
  {
    id: "r5",
    name: "최유진",
    stars: 2,
    product: "블루라이트 차단 안경",
    when: "어제",
    text: "착용감은 편한데 렌즈 노란기가 상품 사진보다 훨씬 진해요.",
    needsReply: true,
  },
  {
    id: "r3",
    name: "정하윤",
    stars: 5,
    product: "트레일 배낭 24L",
    when: "어제",
    text: "산에서 일주일 내내 비를 맞았는데 안쪽은 하나도 안 젖었어요. 주머니 위치도 편해요.",
  },
  {
    id: "r4",
    name: "한지후",
    stars: 3,
    product: "저소음 키보드",
    when: "2일 전",
    text: "타건감은 좋은데 블루투스가 하루에 한 번씩 끊겼어요. 펌웨어를 받고 나서 나아졌어요.",
  },
];

type ReplyState = "sending" | "sent";

/** E-commerce · large. Rating summary with a star histogram and a review card; tap a bar to filter, tap the card to page, reply to low ratings. */
export function CustomerReviewsWidget({ index }: { index?: number }) {
  const [filter, setFilter] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [replies, setReplies] = useState<Record<string, ReplyState>>({});
  const delay = 0.3 + (index ?? 0) * 0.06;

  const list = useMemo(() => (filter === null ? REVIEWS : REVIEWS.filter((r) => r.stars === filter)), [filter]);
  const review = list[page % Math.max(1, list.length)];
  const waiting = REVIEWS.filter((r) => r.needsReply && replies[r.id] !== "sent").length;

  useEffect(() => {
    const sending = Object.keys(replies).filter((k) => replies[k] === "sending");
    if (!sending.length) return;
    const t = window.setTimeout(() => {
      setReplies((r) => ({ ...r, ...Object.fromEntries(sending.map((k) => [k, "sent" as const])) }));
    }, 800);
    return () => window.clearTimeout(t);
  }, [replies]);

  const pickFilter = (stars: number) => {
    setFilter((f) => (f === stars ? null : stars));
    setPage(0);
  };

  return (
    <Widget size="large" index={index} label="고객 리뷰">
      <WidgetHeader
        icon={<Star20Filled />}
        tint="var(--status-warning)"
        title="리뷰"
        subtitle="최근 30일"
        extra={
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={waiting}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", stiffness: 480, damping: 22 }}
              className={cn(
                "shrink-0 rounded-full px-2 py-1 text-[12px] font-semibold",
                waiting ? "bg-status-negative/15 text-status-negative" : "bg-status-positive/15 text-status-positive",
              )}
            >
              {waiting ? `답글 대기 ${waiting}건` : "모두 답변함"}
            </motion.span>
          </AnimatePresence>
        }
      />

      <div className="mt-3 flex gap-4">
        <div className="flex w-[104px] shrink-0 flex-col">
          <AnimatedNumber
            value={AVERAGE}
            format={{ maximumFractionDigits: 1, minimumFractionDigits: 1 }}
            className="text-[34px] leading-none font-semibold tracking-tight text-heading"
          />
          <Stars value={AVERAGE} delay={delay} className="mt-2" />
          <div className="mt-auto text-[12px] text-tertiary">
            <AnimatedNumber value={TOTAL} className="font-semibold text-secondary" suffix="개 리뷰" />
          </div>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-1">
          {DIST.map((n, i) => {
            const stars = 5 - i;
            const on = filter === stars;
            const dim = filter !== null && !on;
            return (
              <li key={stars}>
                <button
                  type="button"
                  onClick={() => pickFilter(stars)}
                  aria-pressed={on}
                  className="hit-44 group flex h-[15px] w-full cursor-pointer items-center gap-2"
                >
                  <span className={cn("w-2 text-[12px] tabular", on ? "font-semibold text-heading" : "text-tertiary")}>
                    {stars}
                  </span>
                  <span className="relative h-[8px] flex-1 overflow-hidden rounded-full bg-fill-tertiary">
                    <motion.span
                      className={cn(
                        "absolute inset-y-0 left-0 origin-left rounded-full",
                        stars <= 2 ? "bg-status-negative" : "bg-status-warning",
                      )}
                      style={{ width: `${Math.max(2, (n / DIST[0]) * 100)}%` }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1, opacity: dim ? 0.3 : 1 }}
                      transition={{
                        scaleX: { type: "spring", stiffness: 120, damping: 20, delay: delay + i * 0.07 },
                        opacity: { duration: 0.2 },
                      }}
                    />
                  </span>
                  <span
                    className={cn(
                      "w-7 text-right text-[12px] tabular transition-colors",
                      on ? "font-semibold text-heading" : "text-tertiary group-hover:text-secondary",
                    )}
                  >
                    {n}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative mt-3 min-h-0 flex-1">
        <AnimatePresence mode="popLayout" initial={false}>
          {review ? (
            <motion.div
              key={`${filter}-${review.id}`}
              role="button"
              tabIndex={0}
              aria-label="다음 리뷰"
              onClick={() => setPage((p) => p + 1)}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setPage((p) => p + 1);
                }
              }}
              initial={{ opacity: 0, x: 28, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -28, filter: "blur(4px)", transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 340, damping: 30 }}
              whileTap={{ scale: 0.985 }}
              className="absolute inset-0 flex cursor-pointer flex-col rounded-2xl bg-fill-quaternary p-3 outline-none"
            >
              <div className="flex items-center gap-2">
                <MemojiAvatar who={review.name} size={30} />
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-[14px] font-semibold text-heading">{review.name}</div>
                  <div className="truncate text-[12px] text-tertiary">{review.when} · 구매 확정</div>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Stars value={review.stars} delay={0.05} small />
                <span className="truncate rounded-full bg-fill-tertiary px-2 py-px text-[12px] font-medium text-secondary">
                  {review.product}
                </span>
              </div>
              <p className="mt-2 line-clamp-4 text-[14px] leading-[1.42] text-heading">{review.text}</p>

              <div className="mt-auto flex items-center gap-2">
                {review.needsReply ? (
                  <ReplyButton
                    state={replies[review.id]}
                    onReply={() => setReplies((r) => (r[review.id] ? r : { ...r, [review.id]: "sending" }))}
                  />
                ) : (
                  <span className="text-[12px] text-tertiary">눌러서 다음 리뷰 보기</span>
                )}
                <div className="ml-auto flex gap-1">
                  {list.map((x, i) => (
                    <motion.span
                      key={x.id}
                      layout
                      className={cn("h-1.5 rounded-full", i === page % list.length ? "w-3 bg-status-warning" : "w-1.5 bg-fill")}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </Widget>
  );
}

/** Five stars, filled to `value`, popping in one after another. */
function Stars({ value, delay, small, className }: { value: number; delay: number; small?: boolean; className?: string }) {
  return (
    <div className={cn("flex", small ? "gap-px text-[12px]" : "gap-1 text-[14px]", className)} aria-label={`별점 ${value.toFixed(1)}점`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.min(1, Math.max(0, value - i));
        return (
          <motion.span
            key={i}
            className="relative grid"
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 16, delay: delay + 0.15 + i * 0.06 }}
          >
            <Star16Regular className="size-[1em] text-tertiary" />
            {fill > 0 ? (
              <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star16Filled className="size-[1em] shrink-0 text-status-warning" />
              </span>
            ) : null}
          </motion.span>
        );
      })}
    </div>
  );
}

function ReplyButton({ state, onReply }: { state?: ReplyState; onReply: () => void }) {
  const sent = state === "sent";
  return (
    <motion.div
      key={sent ? "sent" : "todo"}
      initial={sent ? { scale: 0.85 } : false}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 14 }}
    >
      <Button
        size="small"
        shape="round"
        type="primary"
        loading={state === "sending"}
        aria-pressed={sent}
        onClick={(e) => {
          e.stopPropagation();
          onReply();
        }}
        icon={sent ? <Checkmark16Filled /> : <ArrowReply16Filled />}
        className={cn(
          "font-semibold",
          sent
            ? "pointer-events-none border-0 bg-status-positive/15 text-status-positive shadow-none"
            : "bg-status-negative text-accent-on hover:bg-status-negative/85",
        )}
      >
        {sent ? "답글 완료" : state === "sending" ? "전송 중" : "답글"}
      </Button>
    </motion.div>
  );
}
