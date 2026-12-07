/** 오른쪽 판 맨 위의 탭줄. 22 높이의 각진 세그먼트예요 */
export function TabBar<T extends string>({ label, id, tabs, value, onChange }: { label: string; id: string; tabs: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="wb-ph wl-tabhead">
      <div className="wl-seg wl-seg-fill" role="tablist" aria-label={label}>
        {tabs.map((t) => (
          <button key={t.value} type="button" role="tab" id={`${id}-${t.value}`} aria-selected={value === t.value} aria-controls={`${id}-p`} tabIndex={value === t.value ? 0 : -1} onClick={() => onChange(t.value)}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
