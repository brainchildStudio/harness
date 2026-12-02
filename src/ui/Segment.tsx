import { cn } from "@/ui/kit/lib/utils";

/**
 * 작은 칸용 분절 선택. 눈에 보이는 높이는 28px 이지만 누르는 영역은 hit-44 로 44px 까지 넓힌다.
 * 선택은 옅은 브랜드 색 바탕에 글자색을 바꿔 알리고, 회색 바탕 위에 글자를 올리지 않는다.
 */
export function Segment<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex shrink-0 gap-1 rounded-full p-1 ring-1 ring-line-strong ring-inset", className)}>
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            className={cn(
              "hit-44 relative h-7 cursor-pointer rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors duration-mid",
              on ? "bg-accent-soft text-accent-text" : "text-secondary hover:text-heading",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
