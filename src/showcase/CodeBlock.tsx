// 코드 보여 주기: 줄 번호, 복사 버튼, 규칙 목록으로 칠하는 아주 작은 색칠기
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Copy16Regular, Checkmark16Regular } from "@fluentui/react-icons";

/** 복사하면 잠깐 체크 표시로 바뀌고 되돌아와요 */
export function useCopy(holdMs = 1400) {
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), holdMs);
  };
  return { copied: done, copy };
}

export function CopyButton(props: { text: string }) {
  const { text } = props;
  const { copy, copied } = useCopy();
  const Mark = copied ? Checkmark16Regular : Copy16Regular;
  return (
    <button type="button" aria-label={copied ? "복사됨" : "코드 복사"} onClick={() => copy(text)} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 text-[12px] text-[var(--text-subtle)] transition-colors hover:bg-accent-soft hover:text-[var(--text-default)]">
      <Mark style={copied ? { color: "var(--status-positive)" } : undefined} />
      {copied ? "복사됨" : "복사"}
    </button>
  );
}

type Paint = { re: RegExp; style: CSSProperties };
// 위에 있는 규칙이 먼저 이겨요
const PAINTS: Paint[] = [
  { re: /^(\/\/.*|\/\*.*?\*\/)/, style: { color: "var(--text-subtle)", fontStyle: "italic" } },
  { re: /^("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/, style: { color: "var(--status-positive)" } },
  { re: /^<\/?[A-Za-z][\w.]*/, style: { color: "var(--accent-text)" } },
  { re: /^(?:import|from|export|default|function|return|const|let|type|interface|extends|if|else|true|false|null|undefined|new|async|await)\b/, style: { color: "var(--series-4-text)" } },
  { re: /^\d+(?:\.\d+)?\b/, style: { color: "var(--series-3-text)" } },
];

/** 한 줄을 앞에서부터 읽으며 맞는 규칙으로 칠해요 */
export function highlight(line: string): ReactNode {
  if (!line) return " ";
  const parts: ReactNode[] = [];
  let plain = "";
  for (let at = 0; at < line.length; ) {
    const rest = line.slice(at);
    const hit = /\w/.test(line[at - 1] ?? " ") ? null : PAINTS.map((p) => ({ p, m: p.re.exec(rest) })).find((x) => x.m);
    if (hit?.m) {
      if (plain) parts.push(plain);
      plain = "";
      parts.push(
        <span key={at} style={hit.p.style}>
          {hit.m[0]}
        </span>,
      );
      at += hit.m[0].length;
    } else {
      plain += line[at++];
    }
  }
  if (plain) parts.push(plain);
  return parts;
}

/** 줄 번호가 붙은 코드. 긴 줄은 옆으로 밀려요 */
export function CodeLines({ code }: { code: string }) {
  return (
    <pre className="m-0 max-h-[46vh] overflow-auto py-3 font-mono text-[12px] leading-[1.7] text-[var(--text-default)]">
      {code.replace(/\n$/, "").split("\n").map((text, n) => (
        <div key={n} className="flex whitespace-pre pr-4">
          <span className="w-10 shrink-0 select-none pr-4 text-right text-[var(--text-subtle)]">{n + 1}</span>
          <span>{highlight(text)}</span>
        </div>
      ))}
    </pre>
  );
}
