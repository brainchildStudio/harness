import NumberFlow, { type Format } from "@number-flow/react";
import { useTokens } from "@/tokens/useTokens";
import { cn } from "@/ui/kit/lib/utils";

export interface AnimatedNumberProps {
  value: number;
  format?: Format;
  prefix?: string;
  suffix?: string;
  locales?: string;
  className?: string;
  /** 변화의 부호로 자릿수를 돌리거나(기본), 늘 한 방향으로 돌린다. */
  trend?: -1 | 0 | 1;
  /** 자릿수마다 합성 레이어를 잡아 둔다. 초당 여러 번 바뀌는 숫자에만 켠다. */
  willChange?: boolean;
}

/** 자릿수가 굴러가는 숫자. 굴러가는 시간은 모션 다이얼이 정한다. */
export function AnimatedNumber({
  value,
  format,
  prefix,
  suffix,
  locales = "ko-KR",
  className,
  trend,
  willChange = false,
}: AnimatedNumberProps) {
  const { tokens } = useTokens();
  const ms = tokens.motion.roll;
  const timing = { duration: ms, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
  return (
    <NumberFlow
      value={value}
      format={format}
      prefix={prefix}
      suffix={suffix}
      locales={locales}
      trend={trend}
      willChange={willChange}
      className={cn("tabular", className)}
      transformTiming={timing}
      spinTiming={timing}
      animated={ms > 0}
    />
  );
}
