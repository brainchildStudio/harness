import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { type Entry } from "@/catalog";
import { Icons } from "@/icons/Icons";
import { TokenBoards } from "@/showcase/TokenBoards";
import { Board, ShelfHead } from "@/showcase/Gallery";
import { TransferConfirmAfter } from "../../../fixtures/transfer-confirm.after";
import { TransferConfirmBefore } from "../../../fixtures/transfer-confirm.before";
import { TransferConfirmFinal } from "../../../fixtures/transfer-confirm.final";
import { ThemeRoot } from "@/ui/ThemeRoot";
import { setLang, useT } from "../i18n";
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

const SCREENS = { before: TransferConfirmBefore, after: TransferConfirmAfter, final: TransferConfirmFinal };
type CheckState = NonNullable<FrameState["check"]>;

/** 검사 작업대의 화면. 시연 화면 위에 위반 요소마다 번호 핀을 찍어요. k 번째 핀은 화면의 k 번째 요소에 걸려요 */
function CheckScreen({ check }: { check: CheckState }) {
  const t = useT();
  const Comp = SCREENS[check.which];
  const outer = useRef<HTMLDivElement>(null);
  const fit = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [size, setSize] = useState({ w: 340, h: 0 });
  const [spots, setSpots] = useState<{ x: number; y: number; w: number; h: number }[]>([]);
  const PIN = 22;

  useLayoutEffect(() => {
    const o = outer.current;
    const f = fit.current;
    if (!o || !f) return;
    const run = () => {
      const w = f.offsetWidth || 340;
      const h = f.offsetHeight;
      const s = Math.min(1.6, Math.max(0.5, Math.min(o.clientWidth / w, h ? (window.innerHeight - 32) / h : 1.6)));
      setScale(s);
      setSize({ w, h });
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(o);
    ro.observe(f);
    window.addEventListener("resize", run);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", run);
    };
  }, [check.which]);

  useLayoutEffect(() => {
    const f = fit.current;
    const wrap = f?.parentElement?.parentElement;
    if (!f || !wrap) return;
    const els = f.querySelectorAll("*");
    const base = wrap.getBoundingClientRect();
    setSpots(
      check.pins.map((p) => {
        const r = els[p.el]?.getBoundingClientRect();
        return r ? { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height } : { x: 0, y: 0, w: 0, h: 0 };
      }),
    );
  }, [check.pins, check.which, scale, size.h]);

  // 요소의 오른쪽 위 모서리에 걸고, 다른 핀과 겹치면 왼쪽으로 비켜요
  const placed: { x: number; y: number }[] = [];
  const at = spots.map((b) => {
    let x = Math.min(size.w * scale - PIN, b.x + b.w - PIN * 0.64);
    const y = Math.max(0, b.y - PIN * 0.36);
    while (placed.some((p) => Math.abs(p.x - x) < PIN && Math.abs(p.y - y) < PIN) && x > 0) x -= PIN;
    placed.push({ x, y });
    return { x, y };
  });
  const act = check.pins.findIndex((p) => p.n === check.active);
  const hb = act >= 0 ? spots[act] : null;

  return (
    <div ref={outer} className="fr-check">
      <div className="fr-check-wrap" style={{ width: size.w * scale, height: size.h * scale }}>
        <div style={{ width: size.w * scale, height: size.h * scale }}>
          <div ref={fit} className="fr-check-fit" style={{ width: size.w, transform: `scale(${scale})` }}>
            <Comp />
          </div>
        </div>
        <div className="fr-check-pins">
          {hb ? <span className="fr-check-box" style={{ left: hb.x, top: hb.y, width: hb.w, height: hb.h }} /> : null}
          {check.pins.map((p, i) => (
            <button key={p.n} type="button" className="fr-pin" data-sev={p.severity} data-on={p.n === check.active} aria-label={t(`위반 ${p.n}번`, `Violation ${p.n}`)} style={{ left: at[i]?.x ?? 0, top: at[i]?.y ?? 0, opacity: spots[i] ? 1 : 0 }} onClick={() => send({ src: "harness-frame", type: "pin", n: p.n })}>
              {p.n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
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

  // 프레임은 별도 문서라 쉘이 알려 준 언어를 이 문서의 언어 상태에 넣어요
  const lang = state?.lang;
  useEffect(() => {
    if (lang) setLang(lang);
  }, [lang]);

  const asset = useMemo(() => (state ? parseAsset(state.asset) : null), [state]);
  const board = state?.asset === BOARD_KEY;
  const shot = state?.asset === "check" && state.check;
  if (!state || (!asset && !board && !shot)) return null;
  const { dials } = state;
  return (
    <FrameTokens dials={dials}>
      {(tokens) => (
        <ThemeRoot dark={dials.theme === "dark"}>
          <div className="sc-stage fr-stage" data-finish={dials.finish} data-theme={dials.theme} data-kind={asset ? asset.kind : shot ? "check" : "board"} style={tokens.vars as CSSProperties}>
            {asset ? <Content asset={asset} replay={state.replay} /> : shot ? <CheckScreen check={shot} /> : <StyleBoard />}
          </div>
        </ThemeRoot>
      )}
    </FrameTokens>
  );
}

