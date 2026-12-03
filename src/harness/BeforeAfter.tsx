import { useRef, useState, useLayoutEffect, useMemo } from "react";
import { ChevronRight20Regular, Checkmark16Filled } from "@fluentui/react-icons";
// 공통 조각
import { cn } from "@/ui/cn";
import { TransferConfirmAfter } from "../../fixtures/transfer-confirm.after";
import { TransferConfirmBefore } from "../../fixtures/transfer-confirm.before";
import { TransferConfirmFinal } from "../../fixtures/transfer-confirm.final";
import { HARNESS } from "./data.generated";
import { motion, AnimatePresence } from "motion/react";
import { AnimatedNumber } from "@/motion/animated-number";

type Viol = { line: number; col: number; rule: string; severity: string; message: string; how: string; fixable: boolean; element: number };
type Meta = { tag: string; text: string };
const BEFORE: readonly Viol[] = HARNESS.fixture.before.violations;
const AFTER: readonly Viol[] = HARNESS.fixture.after.violations;
const META: Record<Step, readonly Meta[]> = { before: HARNESS.fixture.before.elements, after: HARNESS.fixture.after.elements, final: HARNESS.fixture.after.elements };

type Step = "before" | "after" | "final";
const STEPS: { key: Step; label: string; sub: string; count: number }[] = [
  { key: "before", label: "고치기 전", sub: "규칙을 어긴 화면", count: BEFORE.length },
  { key: "after", label: "자동 수정 뒤", sub: "ds-lint --fix", count: AFTER.length },
  { key: "final", label: "손질 뒤", sub: "남은 것을 직접 고침", count: 0 },
];
const STAGE: Record<Step, () => React.JSX.Element> = { before: TransferConfirmBefore, after: TransferConfirmAfter, final: TransferConfirmFinal };

const tone = (severity: string) => (severity === "error" ? "text-status-negative ring-status-negative" : "text-status-warning ring-status-warning");

/** 같은 요소에 걸린 위반을 한 묶음으로 본다. 핀 하나가 요소 하나예요. */
type Group = { el: number; label: string; severity: string; items: Viol[] };
function groupOf(list: readonly Viol[], meta: readonly Meta[]): Group[] {
  const by = new Map<number, Viol[]>();
  for (const v of list) by.set(v.element, [...(by.get(v.element) ?? []), v]);
  return [...by]
    .sort((a, b) => a[0] - b[0])
    .map(([el, items]) => {
      const m = meta[el];
      return { el, label: m ? `<${m.tag}>${m.text ? ` ${m.text}` : ""}` : "요소", severity: items.some((v) => v.severity === "error") ? "error" : "warn", items };
    });
}

function Pin({ n, severity, on, className, style, onEnter, onLeave }: { n: number; severity: string; on: boolean; className?: string; style?: React.CSSProperties; onEnter?: () => void; onLeave?: () => void }) {
  return (
    <span aria-hidden style={style} onMouseEnter={onEnter} onMouseLeave={onLeave} className={cn("grid size-5 place-items-center rounded-full bg-raised text-xs font-bold tabular ring-2 transition-transform duration-mid", tone(severity), on && "scale-125", className)}>
      {n}
    </span>
  );
}

/** 규칙별 개수 칩 */
function RuleChips({ list }: { list: readonly Viol[] }) {
  const by = new Map<string, number>();
  for (const v of list) by.set(v.rule, (by.get(v.rule) ?? 0) + 1);
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
      {[...by].map(([rule, n]) => (
        <li key={rule} className="rounded-full px-3 py-1 text-xs text-secondary ring-1 ring-line-strong ring-inset">
          <span className="font-mono">{rule}</span> <span className="font-semibold tabular text-heading">{n}</span>
        </li>
      ))}
    </ul>
  );
}

type Box = { x: number; y: number; h: number; w: number };

/** 시연 화면 위에 위반 핀을 붙인다. 호스트 태그만 쓴 화면이라 k 번째 요소가 k 번째 JSX 여는 태그예요. */
function Stage({ step, groups, hover, setHover }: { step: Step; groups: Group[]; hover: number | null; setHover: (g: number | null) => void }) {
  const fixRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [pins, setPins] = useState<{ x: number; y: number }[]>([]);
  const outerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, w: 340, h: 0 });
  const Comp = STAGE[step];

  // 좁은 화면에서는 화면 그림을 줄여서 가로 스크롤 없이 한 장이 다 보이게 해요
  useLayoutEffect(() => {
    const outer = outerRef.current;
    const fix = fixRef.current;
    if (!outer || !fix) return;
    const run = () => {
      const natural = fix.offsetWidth || 340;
      const room = outer.clientWidth - 16;
      const scale = Math.min(1, Math.max(0.5, room / natural));
      setFit((f) => (f.scale === scale && f.w === natural && f.h === fix.offsetHeight ? f : { scale, w: natural, h: fix.offsetHeight }));
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(outer);
    ro.observe(fix);
    return () => ro.disconnect();
  }, [step]);

  useLayoutEffect(() => {
    const measure = () => {
      const fix = fixRef.current;
      const wrap = wrapRef.current;
      if (!fix || !wrap) return;
      const els = fix.querySelectorAll("*");
      const w = wrap.getBoundingClientRect();
      const bs = groups.map((g) => {
        const r = els[g.el]?.getBoundingClientRect();
        return r ? { x: r.left - w.left, y: r.top - w.top, w: r.width, h: r.height } : { x: 0, y: 0, w: 0, h: 0 };
      });
      // 요소의 오른쪽 위 모서리에 걸고, 다른 핀과 겹치면 왼쪽으로 비켜 줘요
      const placed: { x: number; y: number }[] = [];
      const ps = bs.map((b) => {
        let x = Math.min(w.width - 22, b.x + b.w - 14);
        const y = Math.max(0, b.y - 8);
        while (placed.some((p) => Math.abs(p.x - x) < 22 && Math.abs(p.y - y) < 22) && x > 0) x -= 22;
        placed.push({ x, y });
        return { x, y };
      });
      setBoxes(bs);
      setPins(ps);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (fixRef.current) ro.observe(fixRef.current);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [step, groups, fit.scale]);

  const hb = hover === null ? null : boxes[hover];
  return (
    <div ref={outerRef} className="rounded-[var(--card-radius)] bg-canvas p-2 ring-1 ring-line sm:p-4">
      <div ref={wrapRef} className="relative mx-auto" style={{ width: fit.w * fit.scale, height: fit.h ? fit.h * fit.scale : undefined }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} ref={fixRef} className="w-fit origin-top-left" style={{ scale: fit.scale }} animate={{ opacity: 1 }} initial={{ opacity: 0 }} transition={{ duration: 0.2 }} exit={{ opacity: 0 }}>
            <Comp />
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {hb ? <span className="absolute rounded-[2px] outline-2 -outline-offset-1 outline-accent" style={{ left: hb.x, top: hb.y, width: hb.w, height: hb.h, outlineStyle: "dashed" }} /> : null}
          {step === "final"
            ? null
            : groups.map((g, i) => (
                <Pin key={g.el} n={i + 1} severity={g.severity} on={hover === i} className="pointer-events-auto absolute" style={{ left: pins[i]?.x ?? 0, top: pins[i]?.y ?? 0, opacity: pins[i] ? 1 : 0 }} onEnter={() => setHover(i)} onLeave={() => setHover(null)} />
              ))}
        </div>
      </div>
      {step === "final" ? <p className="m-0 mt-3 text-center text-sm font-semibold text-status-positive">위반 0건</p> : null}
    </div>
  );
}

function GroupRow({ g, n, done, on, setHover, i }: { g: Group; n: number; done: boolean; on: boolean; setHover: (i: number | null) => void; i: number }) {
  return (
    <li onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className={cn("border-b border-line px-1 py-3 transition-colors duration-mid last:border-b-0", on && "bg-accent-soft")}>
      <div className="flex items-center gap-2">
        {done ? (
          <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-accent-on">
            <Checkmark16Filled className="size-3" />
          </span>
        ) : (
          <Pin n={n} severity={g.severity} on={false} className="shrink-0" />
        )}
        <code className="min-w-0 truncate font-mono text-xs font-semibold text-heading">{g.label}</code>
        <span className="text-xs text-tertiary tabular">{g.items.length}건</span>
      </div>
      <ul className="m-0 mt-2 list-none space-y-2 p-0 pl-7">
        {g.items.map((v, k) => (
          <li key={k}>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <code className="font-mono text-xs font-semibold text-accent-text">{v.rule}</code>
              <span className="text-xs text-tertiary tabular">{v.line}줄</span>
              {!done && v.fixable ? <span className="rounded-full bg-accent-soft px-2 text-xs font-semibold text-accent-text">자동 수정</span> : null}
            </div>
            <p className="m-0 mt-1 text-sm text-heading">{v.message}</p>
            <p className="m-0 mt-1 text-xs text-secondary">
              {done ? "고친 내용: " : "고치는 법: "}
              {v.how}
            </p>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function BeforeAfter() {
  const [step, setStep] = useState<Step>("before");
  const list = step === "before" ? BEFORE : AFTER;
  const groups = useMemo(() => groupOf(list, META[step]), [list, step]);
  // 마우스를 올린 묶음 번호
  const [hover, setHover] = useState<number | null>(() => null);
  // 고르는 단계와 묶음은 아래에서 함께 써요
  const autoFixed = BEFORE.length - AFTER.length;

  const headline =
    step === "before"
      ? `규칙 위반 ${BEFORE.length}건이에요`
      : step === "after"
        ? `자동으로 ${autoFixed}건을 고치고 ${AFTER.length}건이 남았어요`
        : `남은 ${AFTER.length}건을 직접 고쳐서 0건이 됐어요`;

  return (
    <div>
      <div role="radiogroup" aria-label="고치는 단계" className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 sm:gap-2">
        {STEPS.map((s, i) => {
          const on = step === s.key;
          return (
            <div key={s.key} className="contents">
              {i > 0 ? <ChevronRight20Regular aria-hidden className="text-tertiary" /> : null}
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setHover(null);
                  setStep(s.key);
                }}
                className={cn("min-h-11 cursor-pointer rounded-[var(--card-radius)] px-3 py-3 text-left ring-1 transition-colors duration-mid", on ? "bg-accent-soft ring-accent" : "bg-raised ring-line hover:ring-line-strong")}
              >
                <span className={cn("block text-xs font-semibold", on ? "text-accent-text" : "text-secondary")}>{s.label}</span>
                <span className="mt-1 block text-heading">
                  <AnimatedNumber value={s.count} className="num-sm" />
                  <span className="ml-1 text-sm font-semibold">건</span>
                </span>
                <span className="mt-1 hidden text-xs text-secondary sm:block">{s.sub}</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)]">
        <div className="min-w-0 lg:w-[404px]">
          <Stage step={step} groups={groups} hover={hover} setHover={setHover} />
          <p className="m-0 mt-2 text-xs text-tertiary">fixtures/transfer-confirm.{step}.tsx 를 그대로 그린 화면이에요. 핀 하나가 요소 하나예요.</p>
        </div>

        <div className="min-w-0">
          <h4 className="m-0 text-base font-bold text-heading">{headline}</h4>
          <div className="mt-3">
            <RuleChips list={list} />
          </div>
          {step === "final" ? <p className="m-0 mt-3 text-sm text-secondary">아래는 자동 수정이 못 건드려서 손으로 고친 항목이에요. 색 대비, 누르는 크기, 이름이 없는 버튼, 말투는 값을 정하는 사람이 필요해요.</p> : null}
          {step === "after" ? <p className="m-0 mt-3 text-sm text-secondary">색, 글자 크기, 간격, 숫자 정렬, 버튼 문구는 규칙이 값을 알아서 바로 고쳤어요. 남은 것은 판단이 필요한 항목이에요.</p> : null}
          <ol className="m-0 mt-3 max-h-[460px] list-none overflow-y-auto p-0 pr-1">
            {groups.map((g, i) => (
              <GroupRow key={`${step}-${g.el}`} g={g} n={i + 1} i={i} done={step === "final"} on={hover === i} setHover={setHover} />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
