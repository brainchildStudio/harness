// 구조는 참고 키트의 첫 화면 벤토(분류마다 하나씩 뽑아 크기가 섞인 한 판)를 옮긴 것. 열 수는 폭에 따라 달라서 Bento 의 채우기 규칙을 그대로 써요
import type { Entry } from "@/catalog/types";
import { Bento } from "./Gallery";

const AREA = { small: 1, medium: 2, large: 4, xlarge: 8 } as const;
/** 한 판의 면적. 큰 칸은 둘까지, 가로로 긴 칸(4x2)은 빼요 */
const TARGET_AREA = 12;

/** 분류마다 첫 위젯을 먼저 담고, 모자라면 작은 위젯으로 채워서 면적이 4의 배수가 되게 다듬어요 */
export function featured(entries: Entry[], categories: string[]): Entry[] {
  const firsts = categories.flatMap((slug) => entries.filter((e) => e.category === slug).slice(0, 1));
  const out: Entry[] = [];
  let total = 0;
  let large = 0;
  for (const e of [...firsts, ...entries.filter((e) => e.size === "small")]) {
    const a = AREA[e.size];
    if (a > 4 || total + a > TARGET_AREA || (a === 4 && large >= 2) || out.includes(e)) continue;
    out.push(e);
    total += a;
    if (a === 4) large++;
    if (total === TARGET_AREA) break;
  }
  while (total % 4 && out.length) {
    const r = total % 4;
    let i = out.findLastIndex((o) => AREA[o.size] <= r);
    if (i < 0) i = out.length - 1;
    total -= AREA[out[i].size];
    out.splice(i, 1);
  }
  return out;
}

/** 위젯 탭 맨 위. 대표 위젯을 크기가 섞인 한 판으로 보여 주고, 배지를 누르면 상세가 열려요 */
export function Hero({ entries, categories, onInspect }: { entries: Entry[]; categories: string[]; onInspect: (e: Entry) => void }) {
  const picked = featured(entries, categories);
  if (!picked.length) return null;
  return (
    <section aria-labelledby="hero-title" className="mt-6">
      <h2 id="hero-title" className="m-0 text-[16px] font-semibold text-heading">
        대표 위젯
      </h2>
      <p className="m-0 mt-1 text-[14px] text-secondary">분류마다 하나씩 뽑았어요. 배지를 누르면 크게 보고 코드를 복사해요.</p>
      <Bento entries={picked} onInspect={onInspect} />
    </section>
  );
}
