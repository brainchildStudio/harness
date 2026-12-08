import { Dismiss12Regular, Dismiss16Regular, Search20Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useRef, type FormEvent, type KeyboardEvent } from "react";
import { usePresets } from "@/motion";

/**
 * 검색창. 글자가 있으면 오른쪽에 지우기 단추가 나오고, Esc 로도 지워져요.
 * Enter 로 검색을 보내요. 지운 뒤에는 포커스가 입력창으로 돌아와요.
 */
export function SearchField({
  value,
  onChange,
  onSubmit,
  label = "검색",
  placeholder = "검색어를 입력해 주세요",
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: (v: string) => void;
  label?: string;
  placeholder?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const p = usePresets();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (value.trim()) onSubmit?.(value.trim());
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && value) {
      e.preventDefault();
      onChange("");
    }
  };
  return (
    <form role="search" className="h-search" onSubmit={submit}>
      <Search20Regular className="h-search-icon" aria-hidden />
      <input ref={input} type="search" aria-label={label} autoComplete="off" className="h-search-input" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={key} />
      <AnimatePresence initial={false}>
        {value ? (
          <motion.button
            key="clear"
            type="button"
            aria-label={`${label} 지우기`}
            className="h-search-clear hit-44 relative"
            {...p.presence}
            onClick={() => {
              onChange("");
              input.current?.focus();
            }}
          >
            <Dismiss16Regular aria-hidden />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </form>
  );
}

/** 최근 검색어 칩 목록. 칩을 누르면 다시 검색하고, X 로 하나씩, 전체 삭제로 한꺼번에 지워요 */
export function RecentSearches({ items, onPick, onRemove, onClear }: { items: string[]; onPick: (v: string) => void; onRemove: (v: string) => void; onClear: () => void }) {
  const p = usePresets();
  return (
    <section aria-label="최근 검색" className="h-recent">
      <div className="h-recent-head">
        <span className="h-recent-title">최근 검색</span>
        {items.length ? (
          <button type="button" className="h-recent-clear hit-44 relative" onClick={onClear}>
            전체 삭제
          </button>
        ) : null}
      </div>
      {items.length === 0 ? <p className="h-recent-empty">최근 검색한 내용이 없어요</p> : null}
      <div className="h-recent-list">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.span key={t} layout="position" className="h-chip" data-soft="true" {...p.presence}>
              <button type="button" className="h-chip-pick hit-44 relative" onClick={() => onPick(t)}>
                {t}
              </button>
              <button type="button" aria-label={`${t} 지우기`} className="h-chip-x hit-44 relative" onClick={() => onRemove(t)}>
                <Dismiss12Regular aria-hidden />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
