import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { components, widgets, type Entry } from "@/catalog";
import { useLang, useT } from "../i18n";
import { categoryName, domainName } from "../labels";
import { ICON_PARTS, TOKEN_PARTS, entryLabel, entryOf, kindNoun, matches, partLabel, shelfOf, type Asset, type Kind } from "./assets";
import { ChevronIcon, SearchIcon } from "./icons";

const KINDS: Kind[] = ["widgets", "components", "icons", "tokens"];
const COUNT: Partial<Record<Kind, number>> = { widgets: widgets.length, components: components.length };

type Props = { asset: Asset; onPick: (a: Asset) => void };

/** 왼쪽 판 「에셋」: 찾기, 종류 칩 넷, 묶음·분류·에셋 목록 */
export function AssetsPanel({ asset, onPick }: Props) {
  const t = useT();
  const lang = useLang();
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const q = query.trim();

  // 방향키로 목록 행을 오가요
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    if (rows.length === 0) return;
    e.preventDefault();
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)));
    rows[next]?.focus();
  };

  return (
    <>
      <h2 className="wb-ph">
        {t("에셋", "Assets")}
        <span className="wl-ph-n">{widgets.length + components.length}</span>
      </h2>
      <div className="wl-find">
        <SearchIcon />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("에셋 찾기", "Find assets")} aria-label={t("에셋 찾기", "Find assets")} />
      </div>
      <div className="wl-kinds" role="group" aria-label={t("에셋 종류", "Asset type")}>
        {KINDS.map((k) => (
          <button key={k} type="button" className="wl-chip" aria-pressed={asset.kind === k} onClick={() => onPick(k === "icons" || k === "tokens" ? { kind: k, section: "all" } : { kind: k })}>
            {kindNoun(k, lang)}
            {COUNT[k] !== undefined ? <i>{COUNT[k]}</i> : null}
          </button>
        ))}
      </div>
      <div className="wl-list" ref={list} onKeyDown={onKeyDown}>
        {asset.kind === "icons" || asset.kind === "tokens" ? <Parts asset={asset} onPick={onPick} q={q} /> : <Tree asset={asset} onPick={onPick} q={q} />}
      </div>
    </>
  );
}

/** 아이콘, 토큰의 절 목록 */
function Parts({ asset, onPick, q }: Props & { asset: Extract<Asset, { section: string }>; q: string }) {
  const lang = useLang();
  const parts: readonly { slug: string; label: string }[] = asset.kind === "icons" ? ICON_PARTS : TOKEN_PARTS;
  const rows = [{ slug: "all", label: lang === "en" ? "All" : "전체" }, ...parts.map((p) => ({ slug: p.slug, label: partLabel(lang, p.slug, p.label) }))].filter((p) => !q || p.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <ul className="wl-rows">
      {rows.map((p) => (
        <li key={p.slug}>
          <button type="button" data-row className="wl-row" aria-current={asset.section === p.slug ? "true" : undefined} onClick={() => onPick({ kind: asset.kind, section: p.slug })}>
            <span className="wl-row-t">{p.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** 위젯, 컴포넌트 트리: 묶음 > 분류 > 에셋 */
function Tree({ asset, onPick, q }: Props & { asset: Extract<Asset, { kind: "widgets" | "components" }>; q: string }) {
  const t = useT();
  const lang = useLang();
  const shelf = shelfOf(asset.kind);
  const [open, setOpen] = useState<Set<string>>(() => new Set([asset.group ?? shelf.groups[0]?.slug ?? ""]));
  const on = entryOf(asset);

  // 고른 에셋의 묶음은 늘 펼쳐 두고, 보이는 자리로 스크롤해요
  useEffect(() => {
    if (asset.group) setOpen((s) => (s.has(asset.group!) ? s : new Set(s).add(asset.group!)));
  }, [asset.group, asset.kind]);
  const here = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    here.current?.scrollIntoView({ block: "nearest" });
  }, [asset]);

  const tree = useMemo(
    () =>
      shelf.groups.map((g) => {
        const own = shelf.items.filter((e) => e.domain === g.slug && (!q || matches(e, q)));
        const cats = shelf.cats.filter((c) => c.domain === g.slug).map((c) => ({ ...c, entries: own.filter((e) => e.category === c.slug) })).filter((c) => c.entries.length > 0);
        return { ...g, count: own.length, cats };
      }),
    [shelf, q],
  );
  const toggle = (slug: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (!n.delete(slug)) n.add(slug);
      return n;
    });

  const noHit = tree.every((g) => g.count === 0);
  return (
    <ul className="wl-rows">
      {tree.map((g) => {
        if (g.count === 0) return null;
        const expanded = q !== "" || open.has(g.slug);
        const board = asset.group === g.slug && !asset.cat && !asset.id;
        return (
          <li key={g.slug}>
            <div className="wl-row wl-row-group" aria-current={board ? "true" : undefined}>
              <button type="button" className="wl-fold" aria-label={`${domainName(lang, g.slug, g.name)} ${expanded ? t("접기", "collapse") : t("펼치기", "expand")}`} aria-expanded={expanded} onClick={() => toggle(g.slug)}>
                <ChevronIcon open={expanded} />
              </button>
              <button
                type="button"
                data-row
                className="wl-row-main"
                onClick={() => {
                  setOpen((s) => new Set(s).add(g.slug));
                  onPick({ kind: asset.kind, group: g.slug });
                }}
              >
                <span className="wl-row-t">{domainName(lang, g.slug, g.name)}</span>
                <span className="wl-n tabular">{g.count}</span>
              </button>
            </div>
            {expanded ? (
              <ul className="wl-rows">
                {g.cats.map((c) => {
                  const catOn = asset.group === g.slug && asset.cat === c.slug && !asset.id;
                  return (
                    <li key={c.slug}>
                      <button type="button" data-row className="wl-row wl-row-cat" aria-current={catOn ? "true" : undefined} onClick={() => onPick({ kind: asset.kind, group: g.slug, cat: c.slug })}>
                        <span className="wl-row-t">{categoryName(lang, g.slug, c.slug, c.name)}</span>
                        <span className="wl-n tabular">{c.entries.length}</span>
                      </button>
                      <ul className="wl-rows">
                        {c.entries.map((e: Entry) => {
                          const cur = on?.id === e.id && on.domain === e.domain;
                          return (
                            <li key={e.id}>
                              <button
                                type="button"
                                data-row
                                ref={cur ? here : undefined}
                                className="wl-row wl-row-item"
                                aria-current={cur ? "true" : undefined}
                                title={lang === "en" ? undefined : e.description}
                                onClick={() => onPick({ kind: asset.kind, group: g.slug, id: e.id })}
                              >
                                <span className="wl-row-t">{entryLabel(lang, e)}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </li>
        );
      })}
      {noHit ? <li className="wl-none">{t(`「${q}」에 맞는 에셋이 없어요`, `No assets match "${q}"`)}</li> : null}
    </ul>
  );
}

