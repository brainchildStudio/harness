// 줄 번호, 복사, 작은 정규식 하이라이터의 구조는 참고 키트의 코드 블록을 우리 토큰으로 옮긴 것
import { Checkmark16Regular, Copy16Regular } from "@fluentui/react-icons";
import { type ReactNode, useState } from "react";

/** 복사하고 잠깐 체크로 바뀌어요 */
export function useCopy(ms = 1400) {
  const [copied, setCopied] = useState(false);
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), ms);
  };
  return { copied, copy };
}

export function CopyButton({ text }: { text: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      aria-label={copied ? "복사됨" : "코드 복사"}
      onClick={() => copy(text)}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 text-[12px] text-[var(--text-subtle)] transition-colors hover:bg-accent-soft hover:text-[var(--text-default)]"
    >
      {copied ? <Checkmark16Regular style={{ color: "var(--status-positive)" }} /> : <Copy16Regular />}
      <span>{copied ? "복사됨" : "복사"}</span>
    </button>
  );
}

/* 의존성 없는 작은 하이라이터. 먼저 맞는 묶음이 이겨요 */
const TOKEN =
  /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.]*)|\b(import|from|export|default|function|return|const|let|type|interface|extends|if|else|true|false|null|undefined|new|async|await)\b|\b(\d+(?:\.\d+)?)\b/gm;
const TONE = [
  { color: "var(--text-subtle)", fontStyle: "italic" },
  { color: "var(--status-positive)" },
  { color: "var(--accent-text)" },
  { color: "var(--series-4-text)" },
  { color: "var(--series-3-text)" },
] as const;

export function highlight(line: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(line.slice(last, at));
    const group = m.slice(1).findIndex((g) => g !== undefined);
    out.push(
      <span key={at} style={TONE[group]}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out.length ? out : " ";
}

/** 줄 번호가 붙은 코드. 긴 줄은 가로로 밀려요 */
export function CodeLines({ code }: { code: string }) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <pre className="m-0 max-h-[46vh] overflow-auto py-3 font-mono text-[12px] leading-[1.7] text-[var(--text-default)]">
      {lines.map((line, i) => (
        <div key={i} className="flex whitespace-pre pr-4">
          <span className="w-10 shrink-0 select-none pr-4 text-right text-[var(--text-subtle)]">{i + 1}</span>
          <span>{highlight(line)}</span>
        </div>
      ))}
    </pre>
  );
}
