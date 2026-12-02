import { ArrowDown12Filled, ArrowUp12Filled } from "@fluentui/react-icons";
import { AnimatedNumber } from "@/motion/animated-number";
import { PCT2 } from "@/format";

/** 금액: 자릿수가 굴러가는 탭 숫자. 크기 세 단계는 숫자 크기 다이얼을 따른다. */
export function Amount({ value, size = "md", unit = "원" }: { value: number; size?: "sm" | "md" | "lg"; unit?: string }) {
  return (
    <span className="h-amount" data-size={size}>
      <AnimatedNumber value={value} format={{ maximumFractionDigits: 0 }} />
      {unit ? <span className="h-amount-unit">{unit}</span> : null}
    </span>
  );
}

/** 등락률: 부호와 화살표를 함께 써서 색만으로 구분하지 않는다. 색은 등락색 다이얼을 따른다. */
export function Delta({ value }: { value: number }) {
  const up = value >= 0;
  const Icon = up ? ArrowUp12Filled : ArrowDown12Filled;
  return (
    <span className="h-delta" data-dir={up ? "up" : "down"}>
      <Icon aria-hidden />
      <AnimatedNumber value={value} format={PCT2} />
    </span>
  );
}
