import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { contrast } from "@/tokens/color";
import { ACCENT_STEPS, NEUTRAL_STEPS, NUMBER_STEPS, PAIRING_META, SPACE_SCALE, TYPE_STEPS, buildTokens, type Tokens } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Button } from "@/ui";
import "./token-boards.css";

export const TOKEN_SECTIONS = [
  { slug: "color", label: "색" },
  { slug: "type", label: "글자" },
  { slug: "shape", label: "간격과 모서리" },
  { slug: "motion", label: "모션" },
  { slug: "fixes", label: "대비 보정" },
] as const;
export type TokenSection = (typeof TOKEN_SECTIONS)[number]["slug"];

// 다이얼 패널과 같은 이름
const NEUTRAL_LABEL = { cool: "차갑게", neutral: "중간", warm: "따뜻하게" } as const;
const DENSITY_LABEL = { compact: "촘촘", regular: "기본", airy: "여유" } as const;
const MOTION_LABEL = { off: "없음", calm: "차분", lively: "생동" } as const;

/** 처음 그릴 때는 가만히 있고, 다이얼로 값이 바뀐 뒤부터 바뀔 때마다 잠깐 물들어요 */
function Live({ children }: { children: string | number }) {
  const seen = useRef(children);
  const moved = useRef(false);
  if (seen.current !== children) {
    seen.current = children;
    moved.current = true;
  }
  return (
    <span key={children} className={moved.current ? "tb-live tabular" : "tabular"}>
      {children}
    </span>
  );
}

type Driver = [name: string, value: string | number];

/** 섹션 머리: 번호와 제목, 오른쪽에는 이 섹션을 움직이는 다이얼의 지금 값 */
function Sect({ no, en, title, note, drivers, children }: { no: string; en: string; title: string; note: string; drivers: Driver[]; children: ReactNode }) {
  return (
    <section className="tb-sect" aria-label={title}>
      <header className="tb-head">
        <div className="min-w-0">
          <p className="tb-no">
            <b>{no}</b>
            {en}
          </p>
          <h3 className="m-0 text-[22px] font-bold leading-tight text-heading">{title}</h3>
          <p className="m-0 mt-2 max-w-[560px] text-[14px] leading-relaxed text-secondary">{note}</p>
        </div>
        <div className="tb-drivers" aria-label="이 섹션을 움직이는 다이얼">
          {drivers.map(([name, value]) => (
            <span key={name} className="tb-driver">
              {name}
              <b>
                <Live>{value}</Live>
              </b>
            </span>
          ))}
        </div>
      </header>
      {children}
    </section>
  );
}

function SubHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="tb-sub">
      <h4 className="m-0 shrink-0 text-[14px] font-bold whitespace-nowrap text-heading">{title}</h4>
      {note ? <p className="m-0 text-right text-[12px] text-tertiary">{note}</p> : null}
    </div>
  );
}

/** 틈 없이 붙은 칩 벽. 지금 역할로 쓰이는 단계에는 이름표가 붙어요 */
function Wall({ steps, colors, tags, ink, paper, thin, narrow }: { steps: readonly number[]; colors: string[]; tags: [string, string][]; ink: string; paper: string; thin?: boolean; narrow: number }) {
  return (
    <div className="tb-wall" data-thin={thin ? "" : undefined} style={{ "--n": steps.length, "--n-narrow": narrow } as CSSProperties}>
      {steps.map((s, i) => {
        const hex = colors[i];
        const used = tags.filter(([, v]) => v.toLowerCase() === hex.toLowerCase()).map(([n]) => n);
        return (
          <div key={s} className="tb-chip" style={{ background: hex, color: contrast(hex, paper) >= contrast(hex, ink) ? paper : ink }}>
            <div className="tb-chip-tags">
              {used.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
            <div className="min-w-0">
              <span className="tb-chip-step tabular">{s}</span>
              <span className="tb-chip-hex tb-mono">{hex}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 역할 색 하나. 견본 글자를 그 색으로 직접 써서 보여 주고, 막대는 카드 바탕 위 대비예요(세로 눈금이 4.5:1) */
function Role({ name, hex, on, sample }: { name: string; hex: string; on: string; sample: string }) {
  const ratio = contrast(hex, on);
  return (
    <li className="tb-role">
      <span className="tb-role-swatch" style={{ background: hex }} />
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[16px] font-bold tabular" style={{ color: hex }}>
            {sample}
          </span>
          <span className="shrink-0 text-[12px] font-semibold text-heading" title="카드 바탕 위 대비">
            <Live>{`${ratio.toFixed(1)}:1`}</Live>
          </span>
        </div>
        <div className="tb-gauge" style={{ color: hex }} aria-hidden>
          <i style={{ width: `${(Math.min(ratio, 12) / 12) * 100}%` }} />
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="tb-mono truncate text-heading">{name}</span>
          <span className="tb-mono shrink-0 text-tertiary">
            <Live>{hex}</Live>
          </span>
        </div>
      </div>
    </li>
  );
}

const SERIES_H = [56, 84, 68, 100, 76, 48];

function Color({ tokens }: { tokens: Tokens }) {
  const s = tokens.semantic;
  const ink = tokens.neutral[tokens.neutral.length - 1];
  const paper = tokens.neutral[0];
  const roles: [string, string, string][] = [
    ["accent.default", s.accent.default, "송금"],
    ["accent.text", s.accent.text, "더 보기"],
    ["text.muted", s.text.muted, "보조 글자"],
    ["trend.up-text", s.trend.upText, "+2.31%"],
    ["trend.down-text", s.trend.downText, "-1.08%"],
    ["text.subtle", s.text.subtle, "설명 글자"],
    ["status.positive", s.status.positive, "완료"],
    ["status.negative", s.status.negative, "실패"],
    ["status.warning", s.status.warning, "주의"],
  ];
  return (
    <>
      <SubHead title="브랜드 램프" note="11단계" />
      <Wall
        steps={ACCENT_STEPS}
        colors={tokens.accent}
        narrow={6}
        ink={ink}
        paper={paper}
        tags={[
          ["버튼", s.accent.default],
          ["강조 글자", s.accent.text],
          ["둘째 색", s.accent.secondary],
        ]}
      />
      <SubHead title="중성색 램프" note="바탕, 글자, 선이 여기서 나와요" />
      <Wall
        thin
        steps={NEUTRAL_STEPS}
        colors={tokens.neutral}
        narrow={7}
        ink={ink}
        paper={paper}
        tags={[
          ["바탕", s.surface.canvas],
          ["카드", s.surface.raised],
          ["선", s.line.default],
          ["설명", s.text.subtle],
          ["보조", s.text.muted],
          ["글자", s.text.default],
        ]}
      />
      <SubHead title="역할 색" note="막대는 카드 바탕 위 대비, 세로 눈금이 4.5:1" />
      <ul className="tb-roles">
        {roles.map(([n, hex, sample]) => (
          <Role key={n} name={n} hex={hex} on={s.surface.raised} sample={sample} />
        ))}
      </ul>
      <SubHead title="시리즈 색" note="차트의 여섯 계열" />
      <div className="tb-plate">
        <div className="tb-series">
          {s.series.fill.map((hex, i) => (
            <div key={i}>
              <span className="tb-series-bar">
                <i style={{ background: hex, height: `${SERIES_H[i % SERIES_H.length]}%` }} />
              </span>
              <span className="tb-mono mt-2 block truncate text-heading">series.{i + 1}</span>
              <span className="tb-mono block truncate text-tertiary">{hex}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Type({ tokens }: { tokens: Tokens }) {
  const pair = PAIRING_META[tokens.dials.pairing];
  return (
    <>
      <div className="tb-type">
        <div className="tb-glyph">
          <p className="tb-mono m-0">font.body</p>
          <div className="tb-glyph-big">가Aa</div>
          <div>
            <p className="m-0 text-[18px] font-bold">
              <Live>{pair.label}</Live>
            </p>
            <p className="m-0 mt-1 text-[14px]">{pair.note}</p>
          </div>
        </div>
        <div className="tb-plate">
          <ul className="tb-ladder">
            {[...TYPE_STEPS].reverse().map((t) => (
              <li key={t.name}>
                <span className="tb-mono text-heading">{t.name}</span>
                <span className="tb-mono tabular text-tertiary">{t.px}px</span>
                <span className="tb-ladder-sample text-heading" style={{ fontSize: t.px, lineHeight: 1.25, fontWeight: 600 }}>
                  가나다 송금 123
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SubHead title="큰 숫자" note="본문 글자는 그대로 두고 금액만 숫자 크기 다이얼을 따라 커져요" />
      <div className="tb-plate">
        <div className="tb-nums">
          {NUMBER_STEPS.map((t) => (
            <div key={t.name}>
              <div className="truncate tabular text-heading" style={{ fontSize: `var(--number-${t.name})`, lineHeight: 1.1, fontWeight: "var(--amount-weight)" as unknown as number, letterSpacing: "var(--amount-tracking)" }}>
                1,284,500원
              </div>
              <p className="tb-mono m-0 mt-2 text-tertiary">
                number.{t.name} <Live>{tokens.vars[`--number-${t.name}`]}</Live>
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const RADIUS_USE = ["작은 조각", "버튼과 입력창", "안쪽 판", "카드와 위젯"];

function Shape({ tokens }: { tokens: Tokens }) {
  const r = (n: number) => tokens.vars[`--radius-${n}`];
  const label = (n: number) => (
    <>
      <span className="tb-mono">
        radius.{n} <Live>{r(n)}</Live>
      </span>
      <span className="text-[12px]">{RADIUS_USE[n - 1]}</span>
    </>
  );
  return (
    <>
      <SubHead title="간격" note="4의 배수 열 단계, 밀도 다이얼이 한꺼번에 줄이고 늘려요" />
      <div className="tb-plate">
        <ol className="tb-stairs">
          {SPACE_SCALE.map((_, i) => (
            <li key={i}>
              <i style={{ width: `var(--space-${i + 1})`, height: `var(--space-${i + 1})` }} />
              <span>
                <span className="tb-mono block text-heading">{i + 1}</span>
                <span className="tb-mono block text-tertiary">
                  <Live>{tokens.vars[`--space-${i + 1}`]}</Live>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <SubHead title="모서리" note="버튼 값 하나에서 네 단계가 나와요. 안쪽일수록 작아요" />
      <div className="tb-nest bg-raised text-heading" style={{ borderRadius: "var(--radius-4)" }}>
        <p>{label(4)}</p>
        <div className="tb-nest" style={{ borderRadius: "var(--radius-3)" }}>
          <p>{label(3)}</p>
          <div className="tb-nest-row">
            <div className="tb-nest-fill" style={{ borderRadius: "var(--radius-2)" }}>
              {label(2)}
            </div>
            <div className="tb-nest-fill" data-soft="" style={{ borderRadius: "var(--radius-1)" }}>
              {label(1)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** cubic-bezier 곡선을 그려요. linear 는 직선이에요 */
function Curve({ name, ease }: { name: string; ease: string }) {
  const m = ease.match(/cubic-bezier\(([^)]+)\)/);
  const [a, b, c, d] = m ? m[1].split(",").map(Number) : [0, 0, 1, 1];
  const y = (v: number) => 100 - v * 100;
  return (
    <div className="tb-curve min-w-0">
      <svg viewBox="-4 -36 108 144" role="img" aria-label={`${name} 곡선`}>
        <path d="M0 100H100M0 100V0" fill="none" stroke="var(--line-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M0 0H100V100" fill="none" stroke="var(--line-default)" strokeWidth="1" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
        <path d={`M0 100C${a * 100} ${y(b)} ${c * 100} ${y(d)} 100 0`} fill="none" stroke="var(--accent-default)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="tb-mono m-0 mt-2 text-heading">{name}</p>
      <p className="tb-mono m-0 break-words text-tertiary">{m ? m[1].replaceAll(" ", "") : "linear"}</p>
    </div>
  );
}

function Motion({ tokens }: { tokens: Tokens }) {
  const [on, setOn] = useState(false);
  const m = tokens.motion;
  // 모션 다이얼을 바꾸면 새 값으로 한 번 달려요
  const level = useRef(m.level);
  useEffect(() => {
    if (level.current === m.level) return;
    level.current = m.level;
    setOn((v) => !v);
  }, [m.level]);
  return (
    <div className="tb-motion">
      <div className="tb-plate">
        {([m.d1, m.d2, m.d3] as const).map((ms, i) => (
          <div key={i} className="tb-lane">
            <span className="tb-mono text-heading">duration.{i + 1}</span>
            <div className="tb-track">
              <span className="tb-ball" data-on={on} style={{ transition: `left ${ms}ms ${m.ease}` }} />
            </div>
            <span className="text-right text-[18px] font-bold text-heading">
              <Live>{`${ms}ms`}</Live>
            </span>
          </div>
        ))}
        <div className="mt-4">
          <Button variant="weak" onClick={() => setOn((v) => !v)}>
            움직여 보기
          </Button>
        </div>
      </div>
      <div className="tb-plate grid content-center">
        <div className="tb-curves">
          <Curve name="ease.default" ease={m.ease} />
          <Curve name="ease.emphasis" ease={m.emphasis} />
        </div>
      </div>
    </div>
  );
}

/** 한 테마의 보정 기록. 판 자체를 그 테마의 카드 색으로 칠해서 고치기 전과 뒤 글자를 그대로 올려 봐요 */
function FixPanel({ name, t }: { name: string; t: Tokens }) {
  const s = t.semantic;
  const bg = s.surface.raised;
  return (
    <div className="tb-fix-panel" style={{ background: bg, color: s.text.default, boxShadow: `inset 0 0 0 1px ${s.line.strong}` }}>
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="m-0 text-[16px] font-bold">{name}</h4>
        <span className="text-[14px] font-semibold">
          <Live>{`${t.fixes.length}건`}</Live>
        </span>
      </div>
      {t.fixes.length === 0 ? (
        <p className="m-0 mt-4 text-[14px]" style={{ color: s.text.muted }}>
          보정이 필요한 색이 없어요
        </p>
      ) : (
        <ul>
          {t.fixes.map((f, n) => (
            <li key={n} className="tb-fix" style={{ borderColor: s.line.default }}>
              <span className="tb-mono truncate">{f.token}</span>
              {[f.from, f.to].map((hex, i) => (
                <span key={i} className={i === 0 ? "order-none min-w-0" : "order-last min-w-0"}>
                  <span className="tb-fix-sample block" style={{ color: hex }}>
                    가Aa
                  </span>
                  <span className="tb-mono block tabular" style={{ color: s.text.muted }}>
                    {contrast(hex, bg).toFixed(1)}:1
                  </span>
                </span>
              ))}
              <span aria-hidden style={{ color: s.text.muted }}>
                →
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TokenBoards({ section }: { section: string }) {
  const { tokens, dials } = useTokens();
  const light = buildTokens({ ...dials, theme: "light" });
  const dark = buildTokens({ ...dials, theme: "dark" });
  const show = (k: TokenSection) => section === "all" || section === k;

  return (
    <div className="tb">
      {show("color") ? (
        <Sect
          no="01"
          en="Color"
          title="색"
          note="브랜드 색상각 하나에서 11단계를 뽑고, 중성색은 온도에 따라 차갑거나 따뜻하게 기울어요. 이름표는 지금 그 단계를 쓰는 역할이에요."
          drivers={[
            ["색상각", `${dials.hue}°`],
            ["중성색 온도", NEUTRAL_LABEL[dials.neutral]],
          ]}
        >
          <Color tokens={tokens} />
        </Sect>
      ) : null}

      {show("type") ? (
        <Sect
          no="02"
          en="Type"
          title="글자"
          note="글꼴 쌍은 고딕만 있어요. 한글은 어느 쌍에서도 Pretendard 가 받고 라틴과 숫자만 바뀌어요."
          drivers={[
            ["글꼴", PAIRING_META[dials.pairing].label.split(" ")[0]],
            ["숫자 크기", `${dials.scale}%`],
          ]}
        >
          <Type tokens={tokens} />
        </Sect>
      ) : null}

      {show("shape") ? (
        <Sect
          no="03"
          en="Space, Radius"
          title="간격과 모서리"
          note="간격은 밀도 다이얼이, 모서리는 모서리 다이얼이 정해요."
          drivers={[
            ["밀도", DENSITY_LABEL[dials.density]],
            ["모서리", `${dials.radius}px`],
          ]}
        >
          <Shape tokens={tokens} />
        </Sect>
      ) : null}

      {show("motion") ? (
        <Sect no="04" en="Motion" title="모션" note="모션 다이얼이 시간 세 단계와 곡선을 정해요. 없음이면 모두 0이에요." drivers={[["모션", MOTION_LABEL[dials.motion]]]}>
          <Motion tokens={tokens} />
        </Sect>
      ) : null}

      {show("fixes") ? (
        <Sect
          no="05"
          en="Contrast"
          title="대비 보정"
          note="글자 색이 바탕과 4.5:1에 못 미치면 엔진이 색상과 채도는 두고 밝기만 밀어서 고쳐요. 왼쪽이 고치기 전, 오른쪽이 고친 뒤예요."
          drivers={[
            ["밝게", `${light.fixes.length}건`],
            ["어둡게", `${dark.fixes.length}건`],
          ]}
        >
          <div className="tb-fixes">
            <FixPanel name="밝게" t={light} />
            <FixPanel name="어둡게" t={dark} />
          </div>
        </Sect>
      ) : null}
    </div>
  );
}
