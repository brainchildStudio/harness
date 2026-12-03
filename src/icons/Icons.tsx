import { useMemo, useState } from "react";
import { PRESETS, activePreset, hueOf } from "@/tokens/engine";
import { CLAY_ROLES, CLAY_TONES, FINISH_NAME, buildClayTokens, type ClayFinish, type ClayRole } from "@/tokens/clay";
import { Segment } from "@/ui/Segment";
import { useTokens } from "@/tokens/useTokens";
import { cn } from "@/ui/cn";
import { CLAY } from "./data.generated";

export const ICON_SECTIONS = [
  { slug: "grid", label: "아이콘 그리드" },
  { slug: "process", label: "만드는 과정" },
  { slug: "tokens", label: "3D 토큰" },
  { slug: "lint", label: "clay-lint" },
] as const;

const MOTION_NAME: Record<string, string> = { bounce: "통통", wiggle: "흔들기", breathe: "숨쉬기", pop: "팝" };
const ROLE_NAME: Record<ClayRole, string> = { primary: "주색", secondary: "보조색", neutral: "중성", white: "흰색" };
const BASE = import.meta.env.BASE_URL;
const FINISH_LABELS = [FINISH_NAME.clay, FINISH_NAME.gloss, FINISH_NAME.glass] as const;
const FINISH_BY_LABEL: Record<string, ClayFinish> = { [FINISH_NAME.clay]: "clay", [FINISH_NAME.gloss]: "gloss", [FINISH_NAME.glass]: "glass" };
const FINISH_NOTE: Record<ClayFinish, string> = {
  clay: "무광 클레이 질감, 3/4 시점, 바닥 그림자예요.",
  gloss: "매끈한 소프트 플라스틱, 은은한 광택, 정면에 가까운 시점이에요.",
  glass: "반투명 유리, 굴절, 은은한 무지개빛 테두리, 정면에 가까운 시점이에요.",
};
const GROUPS = [
  { id: "finance", label: "금융", note: "금융 아이콘 열두 개예요." },
  { id: "hangul", label: "한글", note: "한글 글자 아이콘 네 개예요. 두툼하고 둥근 고딕 획이고, 글자 모양은 Pretendard Black 을 참고 이미지로 넣어서 맞췄어요." },
] as const;
type GroupId = (typeof GROUPS)[number]["id"];
const GROUP_LABELS = GROUPS.map((g) => g.label) as unknown as readonly [string, ...string[]];

type Icon = (typeof CLAY.icons)[number];
type LintCell = { pass: boolean; errors: number; warns: number; violations: readonly { ruleId: string; message: string }[]; metrics: Record<string, unknown>; checked: readonly string[] };

/** 지금 다이얼이 가리키는 프리셋. 직접 조정이면 색상각이 가까운 쪽 */
function usePresetSlug(): { slug: string; exact: boolean } {
  const { dials } = useTokens();
  const hit = activePreset(dials);
  if (hit) return { slug: hit.slug, exact: true };
  const near = [...PRESETS].sort((a, b) => Math.abs(hueOf(a.swatches[1]) - dials.hue) - Math.abs(hueOf(b.swatches[1]) - dials.hue))[0];
  return { slug: near.slug, exact: false };
}

/** 렌더가 있으면 렌더, 없으면 GPT 기준 그림. 렌더는 호버에서 움직임으로 바뀌어요. */
function IconImage({ icon, preset, finish, hover, big }: { icon: Icon; preset: string; finish: ClayFinish; hover: boolean; big?: boolean }) {
  const r = icon.rendered[finish][preset as "personal"];
  const hasRef = icon.ref[finish][preset as "personal"];
  const size = big ? "size-60" : "size-24";
  if (!r.still && !hasRef)
    return (
      <span className={cn("grid place-items-center text-center text-[12px] text-secondary", size)}>
        기준 그림
        <br />
        준비 중
      </span>
    );
  const src = r.still ? `${BASE}clay/${finish}/${preset}/${icon.id}.png` : `${BASE}clay/ref/${finish}/${preset}/${icon.id}.webp`;
  const anim = r.still && (r.motions as readonly string[]).includes(icon.motion) ? `${BASE}clay/${finish}/${preset}/${icon.id}.${icon.motion}.webp` : null;
  return <img src={hover && anim ? anim : src} alt={`${icon.name} 아이콘`} width={big ? 240 : 96} height={big ? 240 : 96} loading="lazy" className={cn("block select-none object-contain", size)} draggable={false} />;
}

function Tile({ icon, preset, finish, on, onPick }: { icon: Icon; preset: string; finish: ClayFinish; on: boolean; onPick: () => void }) {
  const [hover, setHover] = useState(false);
  const rendered = icon.rendered[finish][preset as "personal"].still;
  const ready = rendered || icon.ref[finish][preset as "personal"];
  return (
    <button
      type="button"
      onClick={onPick}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-pressed={on}
      className={cn("flex min-h-11 cursor-pointer flex-col items-center gap-2 rounded-[var(--card-radius)] bg-raised p-3 text-center ring-1 transition-shadow duration-mid", on ? "ring-2 ring-accent" : "ring-line hover:shadow-[var(--elev-pop)]")}
    >
      {/* ds-allow color/token-only: 기준 그림의 흰 바탕과 같은 흰색 판이에요 */}
      <span className="grid w-full place-items-center overflow-hidden rounded-[var(--radius-3)] bg-[#ffffff] py-2">
        <IconImage icon={icon} preset={preset} finish={finish} hover={hover} />
      </span>
      <span className="text-[14px] font-semibold text-heading">{icon.name}</span>
      <span className="text-[12px] text-secondary">{rendered ? `움직임 ${MOTION_NAME[icon.motion]}` : ready ? "Blender 재현 예정" : "그림 준비 중"}</span>
    </button>
  );
}

function Swatch({ label, hex }: { label: string; hex: string }) {
  return (
    <span className="flex items-center gap-2 text-[12px] text-secondary">
      <i className="inline-block size-4 rounded-full ring-1 ring-line" style={{ background: hex }} />
      <span className="tabular">{label}</span>
    </span>
  );
}

function RuleState({ icon, preset, finish, id }: { icon: Icon; preset: string; finish: ClayFinish; id: string }) {
  const l = icon.lint[finish][preset as "personal"] as unknown as LintCell;
  const bad = l.violations.filter((v) => v.ruleId === id);
  const state = bad.length ? "위반" : l.checked.includes(id) ? "통과" : "렌더 뒤";
  return (
    <li className="flex min-h-11 items-start gap-3 border-b border-line py-2 last:border-b-0">
      <span className={cn("mt-1 shrink-0 rounded-full px-2 py-1 text-[12px] font-semibold", state === "통과" ? "bg-accent-soft text-accent-text" : state === "위반" ? "bg-[var(--trend-up-soft)] text-[var(--trend-up-text)]" : "bg-sunken text-secondary")}>{state}</span>
      <span className="min-w-0">
        <code className="text-[12px] text-heading">{id}</code>
        {bad.map((v) => (
          <span key={v.message} className="m-0 block text-[12px] text-secondary">
            {v.message}
          </span>
        ))}
      </span>
    </li>
  );
}

function Detail({ icon, preset, finish, onClose }: { onClose: () => void; icon: Icon; preset: string; finish: ClayFinish }) {
  const { dials } = useTokens();
  const live = useMemo(() => buildClayTokens(dials, "custom", finish), [dials, finish]);
  const usedRoles = CLAY_ROLES.filter((r) => (icon.roles as readonly string[]).includes(r));
  const [hover, setHover] = useState(false);
  return (
    <section className="sc-panel mt-6 p-4 sm:p-5" aria-label={`${icon.name} 상세`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-base font-bold text-heading">{icon.name}</h3>
          <p className="m-0 mt-1 text-sm text-secondary tabular">
            부품 {icon.parts}개, 도형 {icon.shapes.length}종, 기본 움직임 {MOTION_NAME[icon.motion]}{icon.accent ? ", 포인트 재질 사용" : ""}
          </p>
        </div>
        <button type="button" className="sc-iconbtn inline-flex w-auto px-3 text-[14px] font-semibold" onClick={onClose}>
          닫기
        </button>
      </div>
      <div className="mt-4 grid gap-5 md:grid-cols-[240px_minmax(0,1fr)]">
        <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          {/* ds-allow color/token-only: 기준 그림의 흰 바탕과 같은 흰색 판이에요 */}
          <div className="grid place-items-center overflow-hidden rounded-[var(--card-radius)] bg-[#ffffff]">
            <IconImage icon={icon} preset={preset} finish={finish} hover={hover} big />
          </div>
          <p className="m-0 mt-2 text-[12px] text-secondary">{icon.rendered[finish][preset as "personal"].still ? "Blender 렌더예요. 올리면 움직여요." : "GPT 기준 그림이에요. Blender 재현은 집 맥에서 이어서 해요."}</p>
        </div>
        <div className="min-w-0 space-y-5">
          <div>
            <h4 className="m-0 text-sm font-bold text-heading">쓰인 3D 토큰</h4>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {usedRoles.map((r) => (
                <div key={r} className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-secondary">{ROLE_NAME[r]}</span>
                  <div className="flex gap-3">
                    {CLAY_TONES.map((t) => (
                      <Swatch key={t} hex={live.palette[r][t]} label={t} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="m-0 mt-3 text-[12px] leading-relaxed text-secondary">
              결 {FINISH_NAME[finish]}, 재질 거칠기 {live.material.roughness}, 광택 {live.material.specular}{live.material.transmission > 0 ? `, 투과 ${live.material.transmission}, 굴절률 ${live.material.ior}` : ""}{icon.accent ? `, 포인트 재질 금속성 ${live.accentMaterial.metallic}` : ""}, 모서리 둥글기 {live.shape.bevel}, 조명 각도 {live.light.key.azimuth}도, 세기 {live.light.key.energy}W, 카메라 렌즈 {live.camera.lens}mm, 높이각 {live.camera.elevation}도
            </p>
          </div>
          <div>
            <h4 className="m-0 text-sm font-bold text-heading">정의 코드</h4>
            <pre className="m-0 mt-2 max-h-56 overflow-auto rounded-[var(--radius-2)] bg-sunken p-3 text-[12px] leading-relaxed text-heading">{icon.code}</pre>
          </div>
          <div>
            <h4 className="m-0 text-sm font-bold text-heading">clay-lint</h4>
            <ul className="m-0 mt-1 list-none p-0">
              {CLAY.rules.map((r) => (
                <RuleState key={r.id} icon={icon} preset={preset} finish={finish} id={r.id} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Grid({ preset, finish, exact, group }: { preset: string; finish: ClayFinish; exact: boolean; group: GroupId }) {
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const icons = CLAY.icons.filter((i) => i.group === group);
  const pick = icons.find((i) => i.id === picked);
  const name = PRESETS.find((p) => p.slug === preset)?.name ?? preset;
  return (
    <div>
      <p className="m-0 mt-4 text-[12px] text-secondary">
        {name} 프리셋의 아이콘이에요. {exact ? "" : "직접 조정한 값이라 색상각이 가까운 프리셋을 보여 줘요. "}프리셋을 바꾸면 세트가 바뀌어요.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 min-[964px]:grid-cols-4">
        {icons.map((i) => (
          <Tile key={i.id} icon={i} preset={preset} finish={finish} on={picked === i.id} onPick={() => setPicked(picked === i.id ? undefined : i.id)} />
        ))}
      </div>
      {pick ? <Detail icon={pick} preset={preset} finish={finish} onClose={() => setPicked(undefined)} /> : null}
    </div>
  );
}

const STEPS = [
  {
    who: "GPT 가 그림",
    title: "기준 그림",
    lines: ["Codex CLI 로 클레이 아이콘 그림을 먼저 그려요.", "프롬프트에는 공통 톤과 3D 토큰의 색 역할을 말로 적어요.", "고칠 점은 글로만 적어요. 이전 판을 다시 넣으면 그대로 따라 그려서 기준 그림만 넣어요."],
    by: "예전에는 손으로 하던 일",
    from: "캐릭터 그림 시트를 한 장씩 그리고 마음에 드는 것을 골랐어요.",
  },
  {
    who: "Claude 가 Blender 로 옮김",
    title: "도형 조합 재현",
    lines: ["기준 그림을 보고 구, 캡슐, 둥근 상자, 원기둥, 토러스를 조합한 정의(JSON)로 옮겨요.", "재질, 조명, 카메라는 3D 토큰이 정하고, 색은 역할로만 적어요.", "결은 클레이, 소프트 글로시, 글래스 셋이에요. 같은 정의에 토큰만 바꿔 세 결이 나와요.", "기준 그림과 렌더를 나란히 놓고 실루엣 IoU 와 색 거리를 재서, 미달이면 정의를 고쳐 다시 렌더해요."],
    by: "스크립트로 옮긴 것",
    from: "붐치, 호치, 솔치 때 Blender 파이썬에 쓰던 재질, 3점 조명, 부피 유지 바운스 키프레임을 같은 방식으로 담았어요.",
  },
  {
    who: "사람이 고름, 판단",
    title: "품질 판단",
    lines: ["어떤 기준 그림을 쓸지 고르고, 비교판에서 어긋난 곳을 짚어요.", "작게 줄였을 때 읽히는지, 움직임이 귀여운지, 대표작에 실을 만한지 마지막으로 봐요.", "clay-lint 는 규칙만 보고, 취향은 사람이 정해요."],
    by: "사람이 남겨 둔 것",
    from: "손맛이 좋은지 나쁜지는 규칙으로 못 재서 끝까지 사람 눈이 맡아요.",
  },
];

function Process() {
  return (
    <div className="mt-4">
      <ol className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.who} className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
            <p className="m-0 text-[12px] font-semibold text-accent-text">
              {i + 1}단계 · {s.title}
            </p>
            <h4 className="m-0 mt-1 text-base font-bold text-heading">{s.who}</h4>
            <ul className="m-0 mt-3 list-disc space-y-2 pl-4 text-[14px] leading-relaxed text-secondary">
              {s.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p className="m-0 mt-4 text-[12px] font-semibold text-heading">{s.by}</p>
            <p className="m-0 mt-1 text-[12px] leading-relaxed text-secondary">{s.from}</p>
          </li>
        ))}
      </ol>
      <p className="m-0 mt-4 text-[14px] text-secondary">움직임은 그다음이에요. 통통, 흔들기, 숨쉬기, 팝 네 가지를 같은 빌더가 만들어요.</p>
    </div>
  );
}

function TokenBoard({ finish }: { finish: ClayFinish }) {
  const { dials } = useTokens();
  const live = useMemo(() => buildClayTokens(dials, "custom", finish), [dials, finish]);
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
        <h4 className="m-0 text-sm font-bold text-heading">팔레트</h4>
        <p className="m-0 mt-1 text-[12px] text-secondary">다이얼의 색상각과 중성색 온도에서 나와요. 다이얼을 돌려 보세요.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {CLAY_ROLES.map((r) => (
            <div key={r} className="flex items-center gap-4">
              <span className="w-14 text-[12px] font-semibold text-secondary">{ROLE_NAME[r]}</span>
              {CLAY_TONES.map((t) => (
                <Swatch key={t} hex={live.palette[r][t]} label={live.palette[r][t]} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
        <h4 className="m-0 text-sm font-bold text-heading">재질, 조명, 카메라, 모서리, 움직임</h4>
        <dl className="m-0 mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-[14px]">
          {(
            [
              ["결", `${FINISH_NAME[finish]}`],
              ["재질", `거칠기 ${live.material.roughness}, 광택 ${live.material.specular}, 코팅 ${live.material.coat}, 가장자리 빛 ${live.material.sheen}, 속살 투과 ${live.material.subsurface}`],
              ...(live.material.transmission > 0 ? ([["유리", `투과 ${live.material.transmission}, 굴절률 ${live.material.ior}, 테두리 무지개빛 ${live.material.iridescence}`]] as const) : []),
              ["포인트 재질", live.accentMaterial.metallic > 0 ? `금속성 ${live.accentMaterial.metallic}, 거칠기 ${live.accentMaterial.roughness}, 무지개빛 ${live.accentMaterial.iridescence}. 동전, 자물쇠, 선물 리본에만 써요` : "기본 재질과 같아요"],
              ["주 조명", `각도 ${live.light.key.azimuth}도, 높이 ${live.light.key.elevation}도, 세기 ${live.light.key.energy}W, 부드러움 ${live.light.key.size}`],
              ["보조 조명", `각도 ${live.light.fill.azimuth}도, 세기 ${live.light.fill.energy}W, 뒷빛 ${live.light.rim.energy}W, 주변광 ${live.light.ambient}`],
              ["그림자", `부드러움 ${live.light.shadow.softness}, 세기 ${live.light.shadow.strength}`],
              ["카메라", `렌즈 ${live.camera.lens}mm, 좌우 ${live.camera.azimuth}도, 높이각 ${live.camera.elevation}도`],
              ["모서리", `둥글기 ${live.shape.bevel}, 서브디비전 ${live.shape.subdivision}`],
              ["움직임", `찌그러짐 ${live.motion.squash}, 점프 ${live.motion.hop}, 흔들림 ${live.motion.wiggle}도, ${live.motion.frames}프레임 ${live.motion.fps}fps`],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-secondary">{k}</dt>
              <dd className="m-0 tabular text-heading">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function LintBoard() {
  const cells = CLAY.icons.flatMap((i) => Object.values(i.lint).flatMap((byPreset) => Object.values(byPreset).map((l) => ({ id: i.id, l: l as unknown as LintCell }))));
  const pass = cells.filter((c) => c.l.pass).length;
  const compare = CLAY.compare as readonly { icon: string; preset: string; finish: string; iteration: number; iou: number; colorDist: number; pass: boolean }[];
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
        <p className="m-0 text-xs font-semibold text-secondary">정의 검사</p>
        <p className="m-0 mt-2 text-heading">
          <span className="num-md tabular">{pass}</span>
          <span className="text-sm font-semibold text-secondary tabular"> / {cells.length}건 통과</span>
        </p>
        <p className="m-0 mt-2 text-xs text-secondary tabular">아이콘 {CLAY.icons.length}개 x 프리셋 {Object.keys(CLAY.tokens).length}개 x 결 {FINISH_LABELS.length}개예요. 렌더 결과를 보는 규칙은 Blender 렌더 뒤에 돌아요.</p>
      </div>
      <ul className="m-0 list-none rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
        {CLAY.rules.map((r) => (
          <li key={r.id} className="border-b border-line py-2 last:border-b-0">
            <code className="text-[12px] font-semibold text-heading">{r.id}</code>
            <p className="m-0 mt-1 text-[14px] text-secondary">{r.summary}</p>
          </li>
        ))}
      </ul>
      <div className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
        <h4 className="m-0 text-sm font-bold text-heading">비교 기록</h4>
        <p className="m-0 mt-1 text-[12px] text-secondary">
          기준은 실루엣 IoU {CLAY.threshold.iou} 이상, 색 거리 {CLAY.threshold.colorDist} 이하예요.
        </p>
        {compare.length ? (
          <table className="mt-3 w-full text-left text-[14px]">
            <thead>
              <tr className="text-[12px] text-secondary">
                <th className="py-1 font-semibold">아이콘</th>
                <th className="font-semibold">결</th>
                <th className="font-semibold">프리셋</th>
                <th className="font-semibold">판</th>
                <th className="font-semibold">IoU</th>
                <th className="font-semibold">색 거리</th>
                <th className="font-semibold">결과</th>
              </tr>
            </thead>
            <tbody>
              {compare.map((c) => (
                <tr key={`${c.finish}-${c.preset}-${c.icon}-${c.iteration}`} className="tabular">
                  <td className="py-1">{c.icon}</td>
                  <td>{c.finish}</td>
                  <td>{c.preset}</td>
                  <td>{c.iteration}</td>
                  <td>{c.iou}</td>
                  <td>{c.colorDist}</td>
                  <td>{c.pass ? "통과" : "미달"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="m-0 mt-3 text-[14px] text-secondary">Blender 재현 전이라 아직 기록이 없어요. 재현이 시작되면 판마다 점수가 쌓여요.</p>
        )}
      </div>
    </div>
  );
}

function Board({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="sc-panel mt-6 p-4 sm:p-5">
      <h3 className="m-0 text-base font-bold text-heading">{title}</h3>
      <p className="m-0 mt-1 max-w-[620px] text-sm text-secondary">{note}</p>
      {children}
    </section>
  );
}

export function Icons({ section }: { section: string }) {
  const { slug, exact } = usePresetSlug();
  const [finishLabel, setFinishLabel] = useState<string>(FINISH_NAME.clay);
  const finish = FINISH_BY_LABEL[finishLabel];
  const [groupLabel, setGroupLabel] = useState<string>(GROUPS[0].label);
  const group = GROUPS.find((g) => g.label === groupLabel) ?? GROUPS[0];
  const show = (s: string) => section === "all" || section === s;
  return (
    <div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="text-[14px] font-semibold text-heading">결</span>
        <Segment options={FINISH_LABELS} value={finishLabel as (typeof FINISH_LABELS)[number]} onChange={setFinishLabel} label="아이콘 결" />
        <span className="text-[12px] text-secondary">{FINISH_NOTE[finish]} 같은 정의가 토큰만 바뀌어요.</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-[14px] font-semibold text-heading">묶음</span>
        <Segment options={GROUP_LABELS} value={groupLabel as (typeof GROUP_LABELS)[number]} onChange={setGroupLabel} label="아이콘 묶음" />
      </div>
      {show("grid") ? (
        <Board title="아이콘 그리드" note={`${group.note} 아이콘을 누르면 정의 코드, 쓰인 3D 토큰, 검사 결과를 봐요.`}>
          <Grid preset={slug} finish={finish} exact={exact} group={group.id} />
        </Board>
      ) : null}
      {show("process") ? (
        <Board title="만드는 과정" note="GPT 가 그림을 그리면 Claude 가 Blender 로 옮기고, 사람은 고르고 판단해요.">
          <Process />
        </Board>
      ) : null}
      {show("tokens") ? (
        <Board title="3D 토큰" note="색, 재질, 조명, 카메라, 모서리, 움직임이 토큰이에요. 아이콘 정의는 색 역할만 알고 값은 몰라요.">
          <TokenBoard finish={finish} />
        </Board>
      ) : null}
      {show("lint") ? (
        <Board title="clay-lint" note="아이콘 규칙 여덟 개를 정의와 렌더 결과에 돌려요. 결과는 JSON 으로도 나와요.">
          <LintBoard />
        </Board>
      ) : null}
    </div>
  );
}
