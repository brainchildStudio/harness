import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { componentCategories, components, count, widgetCategories, widgets, type Entry } from "@/catalog";
import { copy } from "@/copy";
import { DialPanel } from "@/showcase/DialPanel";
import { ExportDialog } from "@/showcase/ExportDialog";
import { Bento, Shelf } from "@/showcase/Gallery";
import { Harness, HARNESS_SECTIONS } from "@/harness/Harness";
import { Header, type Tab } from "@/showcase/Header";
import { ICON_SECTIONS, Icons } from "@/icons/Icons";
import { Inspector } from "@/showcase/Inspector";
import { Sidebar, type SideItem } from "@/showcase/Sidebar";
import { TOKEN_SECTIONS, TokenBoards } from "@/showcase/TokenBoards";
import { Toasts } from "@/showcase/Toasts";

const EASE = [0.16, 1, 0.3, 1] as const;

const INTRO: Record<Tab, { title: string; body: string }> = {
  widgets: { title: "금융 위젯", body: "아홉 개의 위젯이 모두 같은 토큰에서 색, 모서리, 숫자 크기를 받아요. 위의 다이얼을 돌리면 이 화면이 바로 달라져요." },
  components: { title: "공통 컴포넌트", body: "버튼, 리스트 행, 입력창, 금액, 탭, 배지, 카드, 하단 CTA예요. 색과 크기를 직접 정하지 않고 컴포넌트 토큰만 읽어요." },
  harness: { title: "하네스", body: "디자인 규칙을 사람이 아니라 시스템이 지키게 해요. 규칙 하나를 사람과 AI와 검사기가 같이 읽고, 규칙을 어긴 화면은 바로 되돌아와요." },
  icons: { title: "아이콘", body: "토큰이 지키는 클레이 3D 아이콘이에요. GPT 가 그린 기준 그림을 Blender 도형 조합으로 옮기고, 색은 역할로만 적어서 프리셋을 바꾸면 같은 아이콘이 새 색으로 나와요." },
  tokens: { title: "토큰", body: "원시, 시맨틱, 컴포넌트 세 층으로 쌓은 토큰을 한눈에 봐요. 글자 색은 대비를 자동으로 맞춰요." },
};

const readUrl = () => {
  const q = new URLSearchParams(window.location.search);
  const tab = q.get("tab");
  return { tab: (tab === "components" || tab === "tokens" || tab === "harness" || tab === "icons" ? tab : "widgets") as Tab, cat: q.get("cat") ?? "all" };
};

export function App() {
  const [{ tab, cat }, setView] = useState(readUrl);
  const [picked, setPicked] = useState<Entry | null>(null);
  const [exporting, setExporting] = useState(false);

  // 탭과 분류도 주소에 담아 링크로 그대로 열려요 (다이얼 키는 건드리지 않아요)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (tab === "widgets") q.delete("tab");
    else q.set("tab", tab);
    if (cat === "all") q.delete("cat");
    else q.set("cat", cat);
    const s = q.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}${window.location.hash}`);
  }, [tab, cat]);

  useEffect(() => {
    const timers = new WeakMap<Element, number>();
    const onScroll = (e: Event) => {
      const el = e.target === document ? document.documentElement : e.target;
      if (!(el instanceof Element)) return;
      el.setAttribute("data-scrolling", "");
      window.clearTimeout(timers.get(el));
      timers.set(el, window.setTimeout(() => el.removeAttribute("data-scrolling"), 900));
    };
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  const list = tab === "widgets" ? widgets : components;
  const cats = tab === "widgets" ? widgetCategories : componentCategories;

  const items: SideItem[] = useMemo(() => {
    if (tab === "harness") return [{ slug: "all", label: "전체", count: HARNESS_SECTIONS.length }, ...HARNESS_SECTIONS.map((s) => ({ slug: s.slug, label: s.label, count: 1 }))];
    if (tab === "icons") return [{ slug: "all", label: "전체", count: ICON_SECTIONS.length }, ...ICON_SECTIONS.map((s) => ({ slug: s.slug, label: s.label, count: 1 }))];
    if (tab === "tokens") return [{ slug: "all", label: "전체", count: 5 }, ...TOKEN_SECTIONS.map((s) => ({ slug: s.slug, label: s.label, count: 1 }))];
    return [{ slug: "all", label: "전체", count: count(list, "all") }, ...cats.map((c) => ({ slug: c.slug, label: c.name, count: count(list, c.slug) }))];
  }, [tab, list, cats]);

  const go = (next: Partial<{ tab: Tab; cat: string }>) => {
    setView((v) => ({ ...v, cat: "all", ...next }));
    window.scrollTo({ top: 0 });
  };

  const shown = cat === "all" ? list : list.filter((e) => e.category === cat);
  const catName = cats.find((c) => c.slug === cat)?.name ?? "";
  const intro = INTRO[tab];

  return (
    <div className="mx-auto px-4 pb-24 sm:px-8 md:max-w-[740px] min-[964px]:max-w-[948px] min-[1176px]:max-w-[1160px]">
      <Header tab={tab} onTab={(t) => go({ tab: t })} onExport={() => setExporting(true)} />
      <DialPanel />

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 md:mt-8 md:grid-cols-[216px_minmax(0,1fr)] md:gap-12">
        <Sidebar items={items} value={cat} onChange={(c) => setView((v) => ({ ...v, cat: c }))} />

        <main className="min-w-0">
          <motion.div key={`${tab}/${cat}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            <h1 className="m-0 text-[22px] font-bold tracking-tight text-heading">{intro.title}</h1>
            <p className="mt-2 max-w-[580px] text-[14px] leading-relaxed text-secondary">{intro.body}</p>

            {tab === "harness" ? <Harness section={cat} /> : tab === "icons" ? <Icons section={cat} /> : tab === "tokens" ? <TokenBoards section={cat} /> : cat === "all" ? <Bento entries={shown} onInspect={setPicked} /> : <Shelf name={catName} entries={shown} onInspect={setPicked} />}

            <footer className="mt-24 text-[14px] text-tertiary">{copy.tagline}</footer>
          </motion.div>
        </main>
      </div>

      <AnimatePresence>{picked ? <Inspector key={picked.id} entry={picked} onClose={() => setPicked(null)} /> : null}</AnimatePresence>
      <AnimatePresence>{exporting ? <ExportDialog onClose={() => setExporting(false)} /> : null}</AnimatePresence>
      <Toasts />
    </div>
  );
}
