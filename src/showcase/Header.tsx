import { ArrowDownload20Regular, ArrowRedo20Regular, ArrowUndo20Regular, Link20Regular, Options20Regular, WeatherMoon20Regular, WeatherSunny20Regular } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { copy } from "@/copy";
import { useTokens } from "@/tokens/useTokens";

export type Tab = "widgets" | "components" | "tokens" | "harness" | "icons";
const TABS: Tab[] = ["widgets", "components", "tokens", "icons", "harness"];

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" fill="var(--accent-default)" />
      <path d="M10.5 9.5v13M21.5 9.5v13M10.5 16h11" fill="none" stroke="var(--accent-on)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="26" cy="6" r="2.6" fill="var(--trend-up)" />
    </svg>
  );
}

export function Header({ tab, onTab, onExport }: { tab: Tab; onTab: (t: Tab) => void; onExport: () => void }) {
  const { dials, set, panelOpen, setPanelOpen, history, undo, redo, copyLink } = useTokens();
  const dark = dials.theme === "dark";
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-2">
      <div className="flex min-h-11 items-center gap-3 text-[16px] font-bold tracking-tight text-heading">
        <Logo />
        <span>{copy.product}</span>
      </div>

      <nav className="order-3 flex w-full items-center gap-5 overflow-x-auto md:order-none md:w-auto" aria-label="화면">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => t !== tab && onTab(t)}
            aria-current={t === tab ? "page" : undefined}
            className="relative min-h-11 cursor-pointer text-[16px] font-semibold transition-colors duration-mid"
            style={{ color: t === tab ? "var(--text-default)" : "var(--text-muted)" }}
          >
            {copy.tabs[t]}
            {t === tab ? <motion.span layoutId="nav-bar" className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
          </button>
        ))}
      </nav>

      <div className="flex items-center">
        <button type="button" className="sc-iconbtn" aria-label="되돌리기" title="되돌리기 (Cmd+Z)" onClick={undo} disabled={history.back === 0}>
          <ArrowUndo20Regular />
        </button>
        <button type="button" className="sc-iconbtn" aria-label="다시 하기" title="다시 하기 (Cmd+Shift+Z)" onClick={redo} disabled={history.fwd === 0}>
          <ArrowRedo20Regular />
        </button>
        <button type="button" className="sc-iconbtn" aria-label="링크 복사" title="링크 복사" onClick={copyLink}>
          <Link20Regular />
        </button>
        <button type="button" className="sc-iconbtn" aria-label="내보내기" title="내보내기" onClick={onExport}>
          <ArrowDownload20Regular />
        </button>
        <button type="button" className="sc-iconbtn" aria-label={dark ? "라이트로 바꾸기" : "다크로 바꾸기"} aria-pressed={dark} title={dark ? "라이트" : "다크"} onClick={() => set({ theme: dark ? "light" : "dark" })}>
          {dark ? <WeatherMoon20Regular /> : <WeatherSunny20Regular />}
        </button>
        <button type="button" className="sc-iconbtn ml-1 inline-flex w-auto items-center gap-2 px-3 text-[14px] font-semibold" aria-expanded={panelOpen} aria-controls="dial-panel" onClick={() => setPanelOpen((v) => !v)}>
          <Options20Regular />
          <span>다이얼</span>
        </button>
      </div>
    </header>
  );
}
