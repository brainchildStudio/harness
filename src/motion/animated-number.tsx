import NumberFlow, { type Format } from "@number-flow/react";
import { cn } from "@/ui/cn";
import { useMotion } from "./tokens";

export interface AnimatedNumberProps {
  value: number;
  format?: Format;
  prefix?: string;
  suffix?: string;
  locales?: string;
  className?: string;
  /** 자릿수가 도는 방향. 비우면 값이 늘고 주는 쪽을 따라요 */
  trend?: -1 | 0 | 1;
  /** 초당 여러 번 바뀌는 숫자에만 켠다 */
  willChange?: boolean;
}

/** 값이 바뀌면 자릿수가 굴러가는 숫자. 시간은 모션 다이얼을, 꺼짐은 시스템 설정을 따라요. */
export function AnimatedNumber({ value, format, prefix, suffix, locales = "ko-KR", className, trend, willChange = false }: AnimatedNumberProps) {
  const { roll, off, ease } = useMotion();
  const timing = { duration: roll * 1000, easing: `cubic-bezier(${ease.join(",")})` };
  return (
    <NumberFlow
      className={cn("tabular", className)}
      value={value}
      format={format}
      prefix={prefix}
      suffix={suffix}
      locales={locales}
      trend={trend}
      willChange={willChange}
      transformTiming={timing}
      spinTiming={timing}
      animated={!off}
    />
  );
}
