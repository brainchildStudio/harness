import { cn } from "@/ui/cn";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarStatus = "online" | "away" | "off";

const SERIES = [1, 2, 3, 4, 5, 6] as const;

/** 이름 글자 값을 더해 6색 중 하나로 고정한다. 같은 이름은 늘 같은 색이에요 */
function tone(name: string): number {
  let n = 0;
  for (const ch of name) n += ch.codePointAt(0) ?? 0;
  return SERIES[n % SERIES.length];
}

function initials(name: string): string {
  const t = name.trim();
  if (!t) return "";
  const words = t.split(/\s+/);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return Array.from(t).slice(0, 2).join("").toUpperCase();
}

const STATUS_LABEL: Record<AvatarStatus, string> = { online: "접속 중", away: "자리 비움", off: "오프라인" };

/** 사진 없이 이름의 앞 글자로 만든 동그란 얼굴. 오른쪽 아래에 상태 점을 달 수 있어요 */
export function Avatar({
  name,
  size = "md",
  status,
  className,
}: {
  name: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}) {
  return (
    <span
      className={cn("h-avatar", className)}
      data-size={size}
      data-tone={tone(name)}
      role="img"
      aria-label={status ? `${name}, ${STATUS_LABEL[status]}` : name}
    >
      <span aria-hidden="true">{initials(name)}</span>
      {status ? <span className="h-avatar-dot" data-status={status} aria-hidden="true" /> : null}
    </span>
  );
}

/** 겹쳐 놓은 얼굴 묶음. max 를 넘는 사람은 +N 한 칸으로 줄여요 */
export function AvatarStack({
  names,
  max = 3,
  size = "md",
  className,
}: {
  names: readonly string[];
  max?: number;
  size?: AvatarSize;
  className?: string;
}) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className={cn("h-avatar-stack", className)} data-size={size} role="group" aria-label={`참여자 ${names.length}명`}>
      {shown.map((n) => (
        <Avatar key={n} name={n} size={size} />
      ))}
      {rest > 0 ? (
        <span className="h-avatar h-avatar-more" data-size={size} role="img" aria-label={`외 ${rest}명`}>
          <span aria-hidden="true" className="tabular">+{rest}</span>
        </span>
      ) : null}
    </span>
  );
}
