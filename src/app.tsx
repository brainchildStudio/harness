import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { componentCategories, components, count, widgetCategories, widgets, type Entry } from "@/catalog";
import { copy } from "@/copy";
import { DialPanel } from "@/showcase/DialPanel";
import { ExportDialog } from "@/showcase/ExportDialog";
import { Bento, Shelf } from "@/showcase/Gallery";
import { Harness, HARNESS_SECTIONS } from "@/harness/Harness";
import { Header, type Tab } from "@/showcase/Header";
import { ICON_SECTIONS, Icons } from "@/icons/Icons";
import { PolishPanel } from "@/showcase/PolishPanel";
import { WidgetPanel } from "@/showcase/WidgetPanel";
import { CAT_W, CategoryNav, useCatFold } from "@/showcase/CategoryNav";
import { Chips, type SideItem } from "@/showcase/Chips";
import { Docs } from "@/showcase/Docs";
import { Hero } from "@/showcase/Hero";
import { TOKEN_SECTIONS, TokenBoards } from "@/showcase/TokenBoards";
import { cn } from "@/ui/kit/lib/utils";
import { Toasts } from "@/showcase/Toasts";
import { Tile } from "@/ui";
import { Apps20Regular, Color20Regular, ShieldCheckmark20Regular, Tag20Regular } from "@fluentui/react-icons";
import { HARNESS } from "@/harness/data.generated";
import { useDialAt } from "@/showcase/dialView";
import { useTokens } from "@/tokens/useTokens";

const EASE = [0.16, 1, 0.3, 1] as const;

const INTRO: Record<Tab, { title: string; body: string }> = {
  widgets: { title: "위젯", body: "금융과 쇼핑 위젯이 모두 같은 토큰에서 색, 모서리, 숫자 크기를 받아요. 다이얼을 돌리면 이 화면이 바로 달라져요." },
  components: { title: "공통 컴포넌트", body: "버튼, 리스트 행, 입력창, 금액, 탭, 배지, 카드, 하단 CTA예요. 색과 크기를 직접 정하지 않고 컴포넌트 토큰만 읽어요." },
  harness: { title: "하네스", body: "디자인 규칙을 사람이 아니라 시스템이 지키게 해요. 규칙 하나를 사람과 AI와 검사기가 같이 읽고, 규칙을 어긴 화면은 바로 되돌아와요." },
  icons: { title: "아이콘", body: "토큰이 지키는 클레이 3D 아이콘이에요. GPT 가 그린 기준 그림을 Blender 도형 조합으로 옮기고, 색은 역할로만 적어서 프리셋을 바꾸면 같은 아이콘이 새 색으로 나와요." },
  docs: { title: "문서", body: "설치부터 위젯 만들기, 다이얼과 토큰, 규칙과 검사까지 이 하네스를 쓰는 방법을 모았어요." },
  tokens: { title: "토큰", body: "원시, 시맨틱, 컴포넌트 세 층으로 쌓은 토큰을 한눈에 봐요. 글자 색은 대비를 자동으로 맞춰요." },
};

const readUrl = () => {
  const q = new URLSearchParams(window.location.search);
  const tab = q.get("tab");
  return { tab: (tab === "components" || tab === "tokens" || tab === "harness" || tab === "icons" || tab === "docs" ? tab : "widgets") as Tab, cat: q.get("cat") ?? "all" };
};

/** 위젯과 컴포넌트 탭 위의 요약 카드 한 장. 네 칸은 앱에 이미 있는 값이에요 */
function Summary({ label, total, cats, fixes }: { label: string; total: number; cats: number; fixes: number }) {
  const cells = [
    { Icon: Apps20Regular, name: label, value: total, unit: "개", note: "같은 토큰에서 색을 받아요" },
    { Icon: Tag20Regular, name: "분류", value: cats, unit: "개", note: "분류별로 나눠 봐요" },
    { Icon: ShieldCheckmark20Regular, name: "하네스 규칙", value: HARNESS.rules.length, unit: "개", note: "사람과 AI와 검사기가 같이 읽어요" },
    { Icon: Color20Regular, name: "대비 자동 보정", value: fixes, unit: "건", note: "글자와 바탕 대비 4.5:1 기준" },
  ];
  return (
    <section aria-label="요약" className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
      {cells.map(({ Icon, name, value, unit, note }) => (
        <Tile key={name} icon={<Icon />} title={name}>
          <div className="flex items-baseline gap-1">
            <span className="text-[28px] font-bold tabular text-heading">{value}</span>
            <span className="text-[14px] text-secondary">{unit}</span>
          </div>
          <p className="m-0 mt-1 text-[12px] text-tertiary">{note}</p>
        </Tile>
      ))}
    </section>
  );
}

export function App() {
  const [picked, setPicked] = useState<Entry | null>(null);
  const [polishing, setPolishing] = useState(false);
  const at = useDialAt(picked !== null || polishing);
  const scroller = useRef<HTMLDivElement>(null);
  const { tokens } = useTokens();
  const [{ tab, cat }, setView] = useState(readUrl);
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

  const catFolded = useCatFold();
  const items: SideItem[] = useMemo(() => {
    if (tab === "docs") return [];
    if (tab === "harness") return [{ slug: "all", label: "전체", count: HARNESS_SECTIONS.length }, ...HARNESS_SECTIONS.map((s) => ({ slug: s.slug, label: s.label, count: 1 }))];
    if (tab === "icons") return [{ slug: "all", label: "전체", count: ICON_SECTIONS.length }, ...ICON_SECTIONS.map((s) => ({ slug: s.slug, label: s.label, count: 1 }))];
    if (tab === "tokens") return [{ slug: "all", label: "전체", count: 5 }, ...TOKEN_SECTIONS.map((s) => ({ slug: s.slug, label: s.label, count: 1 }))];
    return [{ slug: "all", label: "전체", count: count(list, "all") }, ...cats.map((c) => ({ slug: c.slug, label: c.name, count: count(list, c.slug) }))];
  }, [tab, list, cats]);

  const go = (next: Partial<{ tab: Tab; cat: string }>) => {
    setView((v) => ({ ...v, cat: "all", ...next }));
    scroller.current?.scrollTo({ top: 0 });
  };

  const shown = cat === "all" ? list : list.filter((e) => e.category === cat);
  const catName = cats.find((c) => c.slug === cat)?.name ?? "";
  const intro = INTRO[tab];

  // 위젯이나 문구 다듬기를 열면 다이얼 자리에 붙고, 닫으면 다이얼이 돌아와요
  const pick = (e: Entry) => {
    setPolishing(false);
    setPicked(e);
  };
  const panel = (where: NonNullable<typeof at>) =>
    picked ? <WidgetPanel key={picked.id} at={where} entry={picked} onClose={() => setPicked(null)} /> : polishing ? <PolishPanel at={where} onClose={() => setPolishing(false)} /> : <DialPanel at={where} onExport={() => setExporting(true)} />;

  // 위젯 탭: 전체 보기는 대표 위젯 한 판과 분류별 선반이고, 분류를 고르면 그 선반 하나예요
  const widgetBody =
    cat === "all" ? (
      <>
        <Hero entries={list} categories={cats.map((c) => c.slug)} onInspect={pick} />
        {cats.filter((c) => count(list, c.slug) > 0).map((c) => (
          <Shelf key={c.slug} name={c.name} entries={list.filter((e) => e.category === c.slug)} onInspect={pick} />
        ))}
      </>
    ) : (
      <Shelf name={catName} entries={shown} onInspect={pick} />
    );

  const head = (
    <>
      <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="m-0 text-[22px] font-bold tracking-tight text-heading">{intro.title}</h1>
            <p className="mt-1 max-w-[640px] text-[14px] leading-relaxed text-secondary">{intro.body}</p>
          </div>
        </div>
        {tab === "widgets" || tab === "components" ? <Summary label={tab === "widgets" ? "위젯" : "컴포넌트"} total={list.length} cats={cats.length} fixes={tokens.fixes.length} /> : null}
      </motion.div>
    </>
  );
  const canvas = (
    <motion.div key={`${tab}/${cat}`} className="mt-6" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      {tab === "docs" ? null : (
        // 넓은 화면의 위젯 탭은 왼쪽 목록이 이 일을 해요
        <div className={cn(tab === "widgets" && "lg:hidden")}>
          <Chips items={items} value={cat} onChange={(c) => setView((v) => ({ ...v, cat: c }))} />
        </div>
      )}

      {tab === "docs" ? <Docs scroller={scroller} /> : tab === "harness" ? <Harness section={cat} /> : tab === "icons" ? <Icons section={cat} /> : tab === "tokens" ? <TokenBoards section={cat} /> : tab === "widgets" ? widgetBody : cat === "all" ? <Bento entries={shown} onInspect={pick} /> : <Shelf name={catName} entries={shown} onInspect={pick} />}

      <footer className="mt-16 text-[14px] text-tertiary">{copy.tagline}</footer>
    </motion.div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--surface-shell)]">
      <Header
        tab={tab}
        onTab={(t) => go({ tab: t })}
        polishOpen={polishing}
        onPolish={() => {
          setPicked(null);
          setPolishing((v) => !v);
        }}
      />

      {/* 상단 바는 고정, 스크롤은 안쪽 시트에서만. 다이얼은 옆에 붙는 두 번째 시트예요(팀 스페이스 채팅 패널과 같은 틀) */}
      <div className="flex min-h-0 flex-1 flex-col px-2 pb-2 pt-2 md:px-4 md:pb-4 md:pt-3">
        <div className="flex min-h-0 flex-1 gap-2">
          <main className={cn("sc-sheet min-h-0 min-w-0 flex-1 overflow-hidden", at === "full" && "hidden")}>
            <div ref={scroller} className="h-full overflow-y-auto overscroll-contain p-4 md:p-6">
              {tab === "widgets" ? (
                // 넓은 화면은 왼쪽에 분류 목록이 붙어 스크롤해도 따라와요
                <div
                  className="lg:grid lg:grid-cols-[var(--cat-w)_minmax(0,1fr)] lg:gap-8 lg:transition-[grid-template-columns] lg:duration-300 lg:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{ "--cat-w": `${catFolded ? CAT_W.folded : CAT_W.open}px` } as CSSProperties}
                >
                  <CategoryNav items={items} value={cat} onChange={(c) => setView((v) => ({ ...v, cat: c }))} className="hidden lg:sticky lg:top-0 lg:block lg:max-h-[calc(100dvh-11rem)] lg:self-start lg:overflow-y-auto" />
                  <div className="min-w-0">
                    {head}
                    {canvas}
                  </div>
                </div>
              ) : (
                <>
                  {head}
                  {canvas}
                </>
              )}
            </div>
          </main>
          {at === "sidebar" || at === "full" ? panel(at) : null}
        </div>
      </div>
      {at === "floating" || at === "sheet" ? panel(at) : null}

      <AnimatePresence>{exporting ? <ExportDialog onClose={() => setExporting(false)} /> : null}</AnimatePresence>
      <Toasts />
    </div>
  );
}
