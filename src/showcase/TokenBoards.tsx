import { useState, type ReactNode } from "react";
import { contrast } from "@/tokens/color";
import { ACCENT_STEPS, NEUTRAL_STEPS, NUMBER_STEPS, SPACE_SCALE, TYPE_STEPS, buildTokens } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Button } from "@/ui";
import { cn } from "@/ui/kit/lib/utils";

export const TOKEN_SECTIONS = [
  { slug: "color", label: "색" },
  { slug: "type", label: "글자" },
  { slug: "shape", label: "간격과 모서리" },
  { slug: "motion", label: "모션" },
  { slug: "fixes", label: "대비 보정" },
] as const;
export type TokenSection = (typeof TOKEN_SECTIONS)[number]["slug"];

function Board({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="sc-panel mt-6 p-5">
      <h3 className="m-0 text-[16px] font-bold text-heading">{title}</h3>
      {note ? <p className="m-0 mt-1 text-[13px] text-secondary">{note}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Ramp({ steps, colors }: { steps: readonly number[]; colors: string[] }) {
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((s, i) => (
        <div key={s} className="min-w-0 text-center">
          <div className="h-12 rounded-[var(--radius-1)] ring-1 ring-inset ring-black/10" style={{ background: colors[i] }} />
          <div className="mt-1 text-[11px] font-semibold tabular text-secondary">{s}</div>
        </div>
      ))}
    </div>
  );
}

function Role({ name, hex, on }: { name: string; hex: string; on: string }) {
  const ratio = contrast(hex, on);
  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="size-8 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: hex }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-[12px] text-heading">{name}</span>
        <span className="block font-mono text-[12px] text-tertiary">{hex}</span>
      </span>
      <span className="shrink-0 text-[12px] tabular text-secondary" title="바탕 위 대비">
        {ratio.toFixed(1)}:1
      </span>
    </li>
  );
}

function Motion() {
  const { tokens } = useTokens();
  const [on, setOn] = useState(false);
  const m = tokens.motion;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {([m.d1, m.d2, m.d3] as const).map((ms, i) => (
          <div key={i} className="rounded-[var(--radius-3)] p-3 ring-1 ring-inset ring-line">
            <div className="font-mono text-[12px] text-tertiary">duration.{i + 1}</div>
            <div className="text-[20px] font-bold tabular text-heading">{ms}ms</div>
            <div className="relative mt-3 h-2 rounded-full bg-line">
              <span className="absolute left-0 top-1/2 size-4 -translate-y-1/2 rounded-full bg-accent" style={{ transform: `translate(${on ? "calc(100cqw - 100%)" : "0"}, -50%)`, left: on ? "calc(100% - 16px)" : 0, transition: `left ${ms}ms ${m.ease}` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button variant="weak" onClick={() => setOn((v) => !v)}>
          움직여 보기
        </Button>
        <span className="font-mono text-[12px] text-tertiary">{m.ease}</span>
      </div>
    </div>
  );
}

export function TokenBoards({ section }: { section: string }) {
  const { tokens, dials } = useTokens();
  const s = tokens.semantic;
  const light = buildTokens({ ...dials, theme: "light" });
  const dark = buildTokens({ ...dials, theme: "dark" });
  const all = section === "all";
  const show = (k: TokenSection) => all || section === k;

  const roles: [string, string][] = [
    ["accent.default", s.accent.default],
    ["accent.text", s.accent.text],
    ["trend.up-text", s.trend.upText],
    ["trend.down-text", s.trend.downText],
    ["status.positive", s.status.positive],
    ["status.negative", s.status.negative],
    ["status.warning", s.status.warning],
    ["text.muted", s.text.muted],
    ["text.subtle", s.text.subtle],
  ];

  return (
    <div>
      {show("color") ? (
        <>
          <Board title="브랜드 램프" note="브랜드 색상각 하나에서 11단계를 뽑아요. 버튼과 강조는 이 중 한 단계를 써요.">
            <Ramp steps={ACCENT_STEPS} colors={tokens.accent} />
          </Board>
          <Board title="중성색 램프" note="온도 다이얼에 따라 차갑거나 따뜻하게 기울어요. 바탕, 글자, 선이 여기서 나와요.">
            <Ramp steps={NEUTRAL_STEPS} colors={tokens.neutral} />
          </Board>
          <Board title="역할 색" note="오른쪽 숫자는 카드 바탕 위 대비예요. 글자로 쓰는 색은 모두 4.5:1 이상이에요.">
            <ul className="m-0 grid list-none gap-x-8 p-0 sm:grid-cols-2">
              {roles.map(([n, hex]) => (
                <Role key={n} name={n} hex={hex} on={s.surface.raised} />
              ))}
            </ul>
            <div className="mt-4 text-[13px] font-semibold text-secondary">시리즈 색</div>
            <div className="mt-2 grid grid-cols-6 gap-2">
              {s.series.fill.map((hex, i) => (
                <div key={hex + i} className="text-center">
                  <div className="h-10 rounded-[var(--radius-2)]" style={{ background: hex }} />
                  <div className="mt-1 font-mono text-[11px] text-tertiary">series.{i + 1}</div>
                </div>
              ))}
            </div>
          </Board>
        </>
      ) : null}

      {show("type") ? (
        <Board title="글자" note={`글꼴 쌍은 고딕만 있어요. 큰 숫자는 숫자 크기 다이얼(${dials.scale}%)을 따라 같이 커져요.`}>
          <div className="grid gap-4 md:grid-cols-2">
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {TYPE_STEPS.map((t) => (
                <li key={t.name} className="flex items-baseline gap-3">
                  <span className="w-12 shrink-0 font-mono text-[12px] text-tertiary">{t.name}</span>
                  <span className="truncate text-heading" style={{ fontSize: t.px, lineHeight: 1.25, fontWeight: 600 }}>
                    가나다 송금하기 123
                  </span>
                </li>
              ))}
            </ul>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {NUMBER_STEPS.map((t) => (
                <li key={t.name} className="flex items-baseline gap-3">
                  <span className="w-24 shrink-0 font-mono text-[12px] text-tertiary">number.{t.name}</span>
                  <span className="tabular text-heading" style={{ fontSize: `var(--number-${t.name})`, lineHeight: 1.1, fontWeight: "var(--amount-weight)" as unknown as number, letterSpacing: "var(--amount-tracking)" }}>
                    1,284,500원
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Board>
      ) : null}

      {show("shape") ? (
        <Board title="간격과 모서리" note="간격은 밀도 다이얼이, 모서리는 모서리 다이얼이 정해요.">
          <div className="grid gap-6 md:grid-cols-2">
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {SPACE_SCALE.map((_, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 font-mono text-[12px] text-tertiary">space.{i + 1}</span>
                  <span className="h-3 rounded-[2px] bg-accent" style={{ width: `var(--space-${i + 1})` }} />
                  <span className="font-mono text-[12px] tabular text-tertiary">{tokens.vars[`--space-${i + 1}`]}</span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="text-center">
                  <div className="aspect-square ring-2 ring-inset ring-[var(--accent-default)]" style={{ borderRadius: `var(--radius-${n})`, background: "var(--accent-soft)" }} />
                  <div className="mt-1 font-mono text-[11px] text-tertiary">radius.{n}</div>
                  <div className="font-mono text-[11px] tabular text-tertiary">{tokens.vars[`--radius-${n}`]}</div>
                </div>
              ))}
            </div>
          </div>
        </Board>
      ) : null}

      {show("motion") ? (
        <Board title="모션" note="모션 다이얼이 시간 세 단계와 곡선을 정해요. 없음이면 모두 0이에요.">
          <Motion />
        </Board>
      ) : null}

      {show("fixes") ? (
        <Board title="대비 보정 기록" note="글자 색이 바탕과 4.5:1에 못 미치면 엔진이 색상과 채도는 두고 밝기만 밀어서 고쳐요.">
          {[
            ["밝은 모드", light.fixes],
            ["어두운 모드", dark.fixes],
          ].map(([name, fixes]) => (
            <div key={name as string} className="mb-3 last:mb-0">
              <div className="mb-1 text-[13px] font-semibold text-secondary">
                {name as string} · {(fixes as typeof light.fixes).length}건
              </div>
              {(fixes as typeof light.fixes).length === 0 ? (
                <p className="m-0 text-[13px] text-tertiary">보정이 필요한 색이 없어요</p>
              ) : (
                <ul className="m-0 list-none p-0">
                  {(fixes as typeof light.fixes).map((f) => (
                    <li key={f.token} className={cn("flex items-center gap-3 py-1.5 text-[12px]")}>
                      <span className="w-36 shrink-0 font-mono text-heading">{f.token}</span>
                      <span className="size-5 rounded-full ring-1 ring-black/15" style={{ background: f.from }} />
                      <span className="font-mono text-tertiary">{f.from}</span>
                      <span className="text-tertiary" aria-hidden>
                        →
                      </span>
                      <span className="size-5 rounded-full ring-1 ring-black/15" style={{ background: f.to }} />
                      <span className="font-mono text-heading">{f.to}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Board>
      ) : null}
    </div>
  );
}
