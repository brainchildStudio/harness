// 숫자와 날짜 표기. 화면에 나가는 모든 금액은 여기를 지난다.
export const KRW = { style: "currency", currency: "KRW", maximumFractionDigits: 0 } as const;
export const KRW_COMPACT = { maximumFractionDigits: 1, notation: "compact", style: "currency", currency: "KRW" } as const;
export const PCT2 = { signDisplay: "always", style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
export const PCT0 = { maximumFractionDigits: 0, style: "percent" } as const;
export const PCT1S = { signDisplay: "always", maximumFractionDigits: 1, style: "percent" } as const;

export const krw = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

// 1,234,500 -> 123만 4,500 처럼 읽는 단위로 줄인다 (작은 칸용)
export function krwShort(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(abs >= 1_000_000_000 ? 1 : 2).replace(/\.?0+$/, "")}억`;
  if (abs >= 10_000) return `${sign}${Math.round(abs / 10_000).toLocaleString("ko-KR")}만`;
  return `${sign}${abs.toLocaleString("ko-KR")}`;
}
