import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { type Entry } from "@/catalog";
import { Icons } from "@/icons/Icons";
import { TokenBoards } from "@/showcase/TokenBoards";
import { Board, ShelfHead } from "@/showcase/Gallery";
import { ThemeRoot } from "@/ui/ThemeRoot";
import { assetKey, entryOf, parseAsset, shelfOf, type Asset } from "../library/assets";
import { StyleBoard } from "../style/StyleBoard";
import { BOARD_KEY } from "../style/boardKey";
import { FrameTokens } from "./FrameTokens";
import { isToFrame, type FromFrame, type FrameState } from "./protocol";

/** 위젯 한 칸의 원래 크기. 격자 한 칸이 196px, 칸 사이가 16px 이에요 */
const CELL = { small: [196, 196], medium: [408, 196], large: [408, 408], xlarge: [820, 408] } as const;

const send = (msg: FromFrame) => window.parent.postMessage(msg, window.location.origin);

/** 한 점. 칸 폭에 맞춰 줄이고, 넓으면 작은 위젯을 최대 1.6배까지 키워 보여요 */
function One({ entry, replay }: { entry: Entry; replay: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [w, h] = CELL[entry.size];
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = avail > 0 ? Math.min(1.6, avail / w) : 1;
  return (
    <div ref={box} className="fr-one">
      <div style={{ width: w * scale, height: h * scale }}>
        <div className="shelf-grid fr-one-fit" style={{ width: w, height: h, transform: `scale(${scale})` }}>
          <div className="fr-one-grid">
            <Suspense fallback={null}>
              <entry.Component key={replay} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 묶음 견본. 전체면 분야마다 한 구역, 분야나 분류면 그 하나 */
function Shelf({ asset, pick }: { asset: Extract<Asset, { kind: "widgets" | "components" }>; pick: (e: Entry) => void }) {
  const shelf = shelfOf(asset.kind);
  const sections = shelf.groups
    .filter((g) => !asset.group || g.slug === asset.group)
    .map((g) => {
      const own = shelf.items.filter((e) => e.domain === g.slug && (!asset.cat || e.category === asset.cat));
      const cat = shelf.cats.find((c) => c.domain === g.slug && c.slug === asset.cat)?.name;
      return { slug: g.slug, name: cat ? `${g.name} · ${cat}` : g.name, own };
    })
    .filter((s) => s.own.length > 0);
  return (
    <div className="fr-shelf">
      {sections.map((s) => (
        <section key={s.slug} aria-label={s.name}>
          <ShelfHead name={s.name} count={s.own.length} />
          <Board entries={s.own} onInspect={pick} />
        </section>
      ))}
    </div>
  );
}

function Content({ asset, replay }: { asset: Asset; replay: number }) {
  const one = entryOf(asset);
  if (one) return <One entry={one} replay={replay} />;
  if (asset.kind === "icons") return <Icons section={asset.section === "all" ? "all" : asset.section} />;
  if (asset.kind === "tokens") return <TokenBoards section={asset.section} />;
  const pick = (e: Entry) => send({ src: "harness-frame", type: "select", asset: assetKey({ kind: asset.kind, group: e.domain, id: e.id }) });
  return <Shelf asset={asset} pick={pick} />;
}

/** 작품 프레임. 쉘에서 받은 다이얼 값으로 이 문서 전체를 칠해요 */
export function Frame() {
  const [state, setState] = useState<FrameState | null>(null);

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin === window.location.origin && isToFrame(e.data)) setState(e.data.state);
    };
    window.addEventListener("message", on);
    send({ src: "harness-frame", type: "ready" });
    return () => window.removeEventListener("message", on);
  }, []);

  const asset = useMemo(() => (state ? parseAsset(state.asset) : null), [state]);
  const board = state?.asset === BOARD_KEY;
  if (!state || (!asset && !board)) return null;
  const { dials } = state;
  return (
    <FrameTokens dials={dials}>
      {(tokens) => (
        <ThemeRoot dark={dials.theme === "dark"}>
          <div className="sc-stage fr-stage" data-finish={dials.finish} data-theme={dials.theme} data-kind={asset ? asset.kind : "board"} style={tokens.vars as CSSProperties}>
            {asset ? <Content asset={asset} replay={state.replay} /> : <StyleBoard />}
          </div>
        </ThemeRoot>
      )}
    </FrameTokens>
  );
}

