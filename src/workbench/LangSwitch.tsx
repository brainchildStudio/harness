import { setLang, useLang, useT, type Lang } from "./i18n";

const LANGS: { value: Lang; label: string }[] = [
  { value: "ko", label: "KO" },
  { value: "en", label: "EN" },
];

/** 한·영 전환. 고른 언어는 랜딩과 같은 키로 브라우저에 남아요 */
export function LangSwitch() {
  const lang = useLang();
  const t = useT();
  return (
    <span className="wb-lang" role="group" aria-label={t("언어", "Language")}>
      {LANGS.map((l) => (
        <button key={l.value} type="button" className={lang === l.value ? "is-on" : undefined} aria-pressed={lang === l.value} onClick={() => setLang(l.value)}>
          {l.label}
        </button>
      ))}
    </span>
  );
}
