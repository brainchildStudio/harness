# 모션 도구

시간과 스프링은 모두 모션 다이얼(off, calm, lively)에서 와요. 다이얼이 off 이거나 시스템이 동작 줄이기를 켜면 움직임이 모두 꺼져요.

```ts
import { useMotion, usePresets, useTicker, useLiveSeries, jitter } from "@/motion";
```

## useMotion()
`{ level, off, d1, d2, d3, roll, ease, stagger, spring: { enter, press, settle } }`. 시간은 초 단위예요. 직접 만든 transition 에 값을 넣을 때 써요.

## 실시간 갱신 (`live.ts`)
- `useTicker(tick, ms, { ref?, paused? })`: ms 마다 tick 을 불러요. ref 요소가 화면 밖이거나 탭이 숨었거나 모션이 꺼지면 멈추고, 돌아오면 이어서 돌아요.
- `useLiveSeries(initial, step, ms, opts)`: 목록 상태를 주기마다 `step(prev, n)` 결과로 바꿔요. 새 점을 넣고 맨 앞을 버리는 식으로 써요.
- `jitter(value, pct = 0.01)`: 값을 ±pct 안에서 흔들어요.

```tsx
const ref = useRef<HTMLDivElement>(null);
const [price, setPrice] = useState(72_200);
useTicker(() => setPrice((p) => Math.round(jitter(p, 0.004))), 1800, { ref });
const series = useLiveSeries(() => seed, (s) => [...s.slice(1), jitter(s.at(-1)!, 0.03)], 1200, { ref });
```

## 프리셋 (`const p = usePresets()`)
- 누름과 올림: `<motion.button {...p.press} />`, `{...p.lift}`, `{...p.tactile}`
- 차례로 등장: 부모 `<motion.ul variants={p.reveal.parent} initial={p.reveal.initial} animate={p.reveal.animate}>`, 자식 `<motion.li variants={p.reveal.child}>`. 하나만 시차를 둘 때는 `<motion.div {...p.enter(i)} />`
- 그려 나가기: `<motion.path d={d} {...p.draw(i)} />`
- 상태 전환: `<AnimatePresence>{open && <motion.div key="a" {...p.presence} />}</AnimatePresence>`
- 목록 재정렬: key 를 지킨 채 `<motion.li {...p.reorder} />`
