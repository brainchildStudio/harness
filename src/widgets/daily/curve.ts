/** 점들을 부드럽게 잇는 SVG path. 위젯 안 작은 그래프용이에요. */
export function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  const [x0, y0] = pts[0];
  let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
  for (let i = 0; i + 1 < pts.length; i++) {
    const p0 = i > 0 ? pts[i - 1] : pts[i];
    const [p1, p2] = [pts[i], pts[i + 1]];
    const p3 = pts[i + 2] ? pts[i + 2] : p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/** 값 목록을 가로 w, 세로 h 안의 점으로 옮겨요. min, max 를 주면 그 범위를 기준으로 해요. */
export function toPoints(values: number[], w: number, h: number, min: number, max: number, pad = 0): [number, number][] {
  const span = Math.max(1e-6, max - min);
  return values.map((v, i) => [(i / Math.max(1, values.length - 1)) * w, pad + (1 - (v - min) / span) * (h - pad * 2)]);
}

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}
