// 틀은 brainchild-space/src/shell/Shell.tsx (상단 바 grid, 탭 알약, 동그란 아이콘 버튼, 좁은 폭의 두 번째 줄 탭)
import { ArrowRedo20Regular, ArrowUndo20Regular, Link20Regular, TextEditStyle20Regular, WeatherMoon20Regular, WeatherSunny20Regular } from "@fluentui/react-icons";
import { cn } from "@/ui/kit/lib/utils";
import { copy } from "@/copy";
import { activePreset } from "@/tokens/engine";
import { setDialOpen, useDialView } from "./dialView";
import { useTokens } from "@/tokens/useTokens";

export type Tab = "widgets" | "components" | "tokens" | "harness" | "icons" | "docs";
const TABS: Tab[] = ["widgets", "components", "tokens", "icons", "harness", "docs"];
// 브레인차일드 얼굴 마크(얼굴 키움, 선만 남긴 brainchild-face.svg). 원본: Works_team/brainchild-space/public/brand/mark-3f5ef2bca20e.svg (팀 스페이스 상단 로고)
export function Logo({ size = 22 }: { size?: number }) {
  // 얼굴 선만 마스크로 쓰고 칸과 선 색은 셸 토큰에서 받아요. 어두운 바는 검은 칸에 흰 얼굴, 밝은 바는 흰 칸에 어두운 얼굴
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-lg border border-[var(--line-shell)] bg-[var(--surface-shell-raised)]" style={{ width: size, height: size }}>
      <span className="size-full bg-[var(--text-on-shell)] [mask:url(/brand/brainchild-face.svg)_center/contain_no-repeat]" />
    </span>
  );
}

const ROUND = "relative inline-flex size-10 hit-44 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--line-shell-strong)] bg-[var(--surface-shell-raised)] text-[var(--text-on-shell-icon)] transition-colors hover:text-[var(--text-on-shell)] disabled:cursor-default disabled:opacity-40 aria-pressed:border-[var(--text-on-shell-muted)] aria-pressed:text-[var(--text-on-shell)]";

const navItem = (on: boolean) =>
  cn("inline-flex h-10 hit-44 shrink-0 cursor-pointer items-center rounded-full border-0 text-[14px] whitespace-nowrap transition-colors", on ? "bg-[var(--surface-shell-active)] px-4 font-medium text-[var(--text-on-shell-active)]" : "bg-transparent px-3 text-[var(--text-on-shell-muted)] hover:text-[var(--text-on-shell)]");

/** 토큰 칩(brainchild-space/src/components/TokenChip.tsx 의 겉모습): 색 점 + 프리셋 이름 + 회색 hex. 누르면 다이얼 열고 닫기. 휴대폰 폭에서는 색 점만 */
function DialChip() {
  const { dials, tokens } = useTokens();
  const { open } = useDialView();
  const accent = dials.primary ?? tokens.semantic.accent.default;
  const name = activePreset(dials)?.name ?? "직접 조정";
  return (
    <button
      type="button"
      aria-label={`다이얼, ${name} ${accent}`}
      aria-pressed={open}
      aria-controls="dial-panel"
      onClick={() => setDialOpen(!open)}
      className="relative inline-flex h-10 hit-44 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--line-shell-strong)] bg-[var(--surface-shell-raised)] px-3 text-[var(--text-on-shell-icon)] transition-colors hover:text-[var(--text-on-shell)] aria-pressed:border-[var(--text-on-shell-muted)] aria-pressed:text-[var(--text-on-shell)] max-md:size-10 max-md:justify-center max-md:px-0"
    >
      <span className="size-4 rounded-full ring-2 ring-[var(--line-shell-strong)]" style={{ background: accent }} aria-hidden />
      <span className="hidden text-[14px] font-medium md:inline">{name}</span>
      <span className="hidden text-[12px] text-[var(--text-on-shell-muted)] opacity-70 lg:inline">{accent}</span>
    </button>
  );
}

function MainNav({ tab, onTab, className }: { tab: Tab; onTab: (t: Tab) => void; className?: string }) {
  return (
    <nav aria-label="화면" className={cn("flex items-center gap-1", className)}>
      {TABS.map((t) => (
        <button key={t} type="button" onClick={() => t !== tab && onTab(t)} aria-current={t === tab ? "page" : undefined} className={navItem(t === tab)}>
          {copy.tabs[t]}
        </button>
      ))}
    </nav>
  );
}

/** 상단 바. 왼쪽 로고와 이름, 가운데 탭(xl 이상), 오른쪽 동그란 아이콘 버튼. xl 미만은 탭이 두 번째 줄에서 가로로 밀려요 */
export function Header({ tab, onTab, polishOpen, onPolish }: { tab: Tab; onTab: (t: Tab) => void; polishOpen: boolean; onPolish: () => void }) {
  const { dials, set, history, undo, redo, copyLink } = useTokens();
  const dark = dials.theme === "dark";
  return (
    <>
      <header className="grid h-12 shrink-0 grid-cols-[1fr_auto] items-center gap-3 px-4 md:h-[72px] md:px-5 xl:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 items-center gap-3 justify-self-start text-[16px] font-semibold text-[var(--text-on-shell)]">
          <Logo size={36} />
          <span className="truncate">{copy.product}</span>
        </div>

        <MainNav tab={tab} onTab={onTab} className="hidden xl:flex" />

        <div className="flex items-center gap-3 justify-self-end">
          <button type="button" aria-label="문구 다듬기" aria-pressed={polishOpen} aria-controls="polish-panel" onClick={onPolish} className="relative inline-flex h-10 hit-44 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--line-shell-strong)] bg-[var(--surface-shell-raised)] px-3 text-[14px] font-medium text-[var(--text-on-shell-icon)] transition-colors hover:text-[var(--text-on-shell)] aria-pressed:border-[var(--text-on-shell-muted)] aria-pressed:text-[var(--text-on-shell)] max-md:size-10 max-md:justify-center max-md:px-0">
            <TextEditStyle20Regular />
            <span className="hidden md:inline">문구</span>
          </button>
          <DialChip />
          <button type="button" className={`${ROUND} max-sm:hidden`} aria-label="되돌리기" title="되돌리기 (Cmd+Z)" onClick={undo} disabled={history.back === 0}>
            <ArrowUndo20Regular />
          </button>
          <button type="button" className={`${ROUND} max-sm:hidden`} aria-label="다시 하기" title="다시 하기 (Cmd+Shift+Z)" onClick={redo} disabled={history.fwd === 0}>
            <ArrowRedo20Regular />
          </button>
          <button type="button" className={`${ROUND} max-sm:hidden`} aria-label="링크 복사" title="링크 복사" onClick={copyLink}>
            <Link20Regular />
          </button>
          <button type="button" className={ROUND} aria-label={dark ? "라이트로 바꾸기" : "다크로 바꾸기"} title={dark ? "라이트" : "다크"} onClick={() => set({ theme: dark ? "light" : "dark" })}>
            {dark ? <WeatherMoon20Regular /> : <WeatherSunny20Regular />}
          </button>
        </div>
      </header>

      <MainNav tab={tab} onTab={onTab} className="shrink-0 overflow-x-auto px-4 py-2 xl:hidden" />
    </>
  );
}
