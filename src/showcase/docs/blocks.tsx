// 문서 블록을 종류별로 그려요. 읽는 글이라 본문은 16px, 줄 간격은 넉넉하게 잡아요.
import { useRef, useState, type ReactNode } from "react";
import { Play20Filled } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";
import { CodeLines, CopyButton } from "../CodeBlock";
import { SIZE_SPECS, type Block, type Chapter } from "./content";

export type Anchor = { id: string; label: string };

const VIDEO_LABEL = "시연 영상";

/** 오른쪽 「이 장에서」에 나올 자리. 작은 제목, 단계 이름, 영상이 대상이에요 */
export function anchorsOf(chapter: Chapter): Anchor[] {
  const labels = chapter.blocks.flatMap((b) => (b.kind === "sub" ? [b.title] : b.kind === "steps" ? b.steps.map((s) => s.title) : b.kind === "video" ? [VIDEO_LABEL] : []));
  return labels.map((label, n) => ({ id: `${chapter.id}-${n + 1}`, label }));
}

const BODY = "m-0 text-[16px] leading-[1.75] text-secondary";
const PLATE = "rounded-xl bg-raised ring-1 ring-inset ring-line";
const HEAD = "scroll-mt-6 m-0 font-semibold tracking-[-0.02em] text-heading";

function SizeChart() {
  return (
    <div className="grid grid-cols-2 gap-3 @xl/art:grid-cols-4">
      {SIZE_SPECS.map(({ name, across, down }) => (
        <figure key={name} className={cn("m-0 p-4", PLATE)}>
          <div className="grid h-[72px] place-items-center" aria-hidden>
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${across}, 16px)`, gridAutoRows: across > 2 ? 8 : 16 }}>
              {Array.from({ length: across * down }, (_, n) => (
                <span key={n} className="rounded bg-accent" />
              ))}
            </div>
          </div>
          <figcaption className="mt-3 flex items-baseline justify-between gap-2">
            <span className="font-mono text-[12px] text-heading">{name}</span>
            <span className="font-mono text-[12px] text-tertiary tabular">{`${across}x${down}`}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** 시연 영상. 길어서 저절로 돌지 않고, 누르면 그 자리에서 재생돼요. 소리 트랙은 인코딩에서 뺐어요 */
function Demo({ block, id }: { block: Extract<Block, { kind: "video" }>; id?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    setStarted(true);
    void video.current?.play().catch(() => undefined);
  };
  return (
    <figure id={id} className="m-0 scroll-mt-6">
      <div className="relative aspect-[1280/800] overflow-hidden rounded-2xl bg-black ring-1 ring-line">
        <video ref={video} src={block.src} poster={block.poster} aria-label={block.caption} muted playsInline controls={started} preload="none" width={1280} height={800} className="block size-full" />
        {started ? null : (
          <button type="button" onClick={start} aria-label={`${VIDEO_LABEL} 재생`} className="dx-play absolute inset-0 flex cursor-pointer items-end border-0 bg-transparent p-4">
            <span className="dx-play-pill inline-flex min-h-11 items-center gap-3 rounded-full pl-1 pr-4 text-[14px] font-semibold">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-accent-on">
                <Play20Filled />
              </span>
              재생
              <span className="font-mono text-[12px] font-normal tabular">1:20</span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-[14px] leading-relaxed text-tertiary">{block.caption}</figcaption>
    </figure>
  );
}

export function Draw({ block, ids }: { block: Block; ids: Map<string, string> }): ReactNode {
  switch (block.kind) {
    case "text":
      return <p className={BODY}>{block.body}</p>;
    case "video":
      return <Demo block={block} id={ids.get(VIDEO_LABEL)} />;
    case "sub":
      return (
        <h2 id={ids.get(block.title)} className={cn(HEAD, "mt-8 text-[22px]")}>
          {block.title}
        </h2>
      );
    case "sizes":
      return <SizeChart />;
    case "code":
      return (
        <div className={cn("overflow-hidden", PLATE)}>
          <div className="flex items-center gap-2 border-b border-line pl-4 pr-1">
            <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-tertiary">{block.file ?? "터미널"}</span>
            <CopyButton text={block.body} />
          </div>
          <CodeLines code={block.body} />
        </div>
      );
    case "table":
      return (
        <div className={cn("overflow-x-auto", PLATE)}>
          <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line">
                {block.head.map((h) => (
                  <th key={h} className="px-4 py-3 text-[12px] font-medium text-tertiary">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-b border-line align-top last:border-0">
                  {row.map((text, c) => (
                    <td key={c} className={cn("px-4 py-3", c === 0 ? "whitespace-nowrap font-mono text-[12px] leading-[22px] text-heading" : c === 1 ? "font-mono text-[12px] leading-[22px] text-secondary" : c === 2 ? "whitespace-nowrap text-[12px] leading-[22px] text-tertiary" : "leading-[22px] text-secondary")}>
                      {text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "terms":
      return (
        <dl className="m-0 border-t border-line">
          {block.rows.map(([term, note]) => (
            <div key={term} className="grid gap-x-6 gap-y-1 border-b border-line py-3 @xl/art:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
              <dt className="min-w-0 text-[14px] leading-[1.7]">
                {/* 명령과 토큰 이름만 코드 조각으로, 우리말 용어는 굵은 글자로 둬요 */}
                {/[a-z]/i.test(term) ? <code className="dx-code">{term}</code> : <span className="font-semibold text-heading">{term}</span>}
              </dt>
              <dd className="m-0 text-[14px] leading-[1.7] text-secondary">{note}</dd>
            </div>
          ))}
        </dl>
      );
    case "facts":
      return (
        <dl className="m-0 grid grid-cols-3 border-y border-line">
          {block.rows.map(([value, name], n) => (
            <div key={name} className={cn("flex flex-col-reverse gap-1 py-4", n > 0 && "border-l border-line pl-4")}>
              <dt className="text-[12px] text-tertiary">{name}</dt>
              <dd className="m-0 text-[28px] font-bold leading-none tracking-[-0.03em] text-heading tabular">{value}</dd>
            </div>
          ))}
        </dl>
      );
    case "cards":
      return (
        <ul className={cn("m-0 grid list-none gap-3 p-0", block.rows.length === 3 ? "@2xl/art:grid-cols-3" : "@xl/art:grid-cols-2")}>
          {block.rows.map((r, n) => (
            <li key={r.title} className={cn("flex flex-col gap-2 p-4", PLATE)}>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[12px] text-accent-text tabular">{String(n + 1).padStart(2, "0")}</span>
                <span className="text-[16px] font-semibold text-heading">{r.title}</span>
              </div>
              <p className="m-0 flex-1 text-[14px] leading-[1.7] text-secondary">{r.body}</p>
              <span className="break-words font-mono text-[12px] text-tertiary">{r.tag}</span>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="m-0 flex list-none flex-col p-0">
          {block.steps.map((s, n) => (
            <li key={s.title} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-4 pb-8 last:pb-0">
              {n < block.steps.length - 1 ? <span aria-hidden className="absolute bottom-1 left-4 top-9 w-px bg-line" /> : null}
              <span className="grid size-8 place-items-center rounded-full bg-raised font-mono text-[12px] text-heading ring-1 ring-inset ring-line-strong">{n + 1}</span>
              <div className="flex min-w-0 flex-col gap-3">
                <h2 id={ids.get(s.title)} className={cn(HEAD, "text-[18px] leading-8")}>
                  {s.title}
                </h2>
                {s.blocks.map((b, i) => (
                  <Draw key={i} block={b} ids={ids} />
                ))}
              </div>
            </li>
          ))}
        </ol>
      );
  }
}
