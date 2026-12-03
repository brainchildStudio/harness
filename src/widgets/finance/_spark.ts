/** 값 목록을 w x h 상자 안의 꺾은선 path 로 바꿔요. 범위는 값의 최소와 최대에 맞춰요. */
export function linePath(values: number[], w: number, h: number, pad = 4): { d: string; last: [number, number]; lo: number; hi: number } {
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  const range = hi === lo ? 1 : hi - lo;
  const pts = values.map((v, i): [number, number] => [(w * i) / Math.max(values.length - 1, 1), pad + (h - pad * 2) * (1 - (v - lo) / range)]);
  const d = pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
  return { d, last: pts[pts.length - 1], lo, hi };
}

/** 첫 값과 끝 값 사이를 부드럽게 이은 면 path 의 닫는 부분 */
export function areaPath(d: string, w: number, h: number): string {
  return `${d} L${w} ${h} L0 ${h} Z`;
}
