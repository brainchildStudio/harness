import { APP_PRESET, PRESETS, activePreset } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { useLang, useT } from "../i18n";
import { presetName, presetNote } from "../labels";
import type { Trail } from "./trail";

type Props = { trail: Trail; onJump: (index: number) => void; onPicked: () => void };

/** 왼쪽 판 「프리셋」. 프리셋 목록과 직접 조정, 되돌리기 기록이에요 */
export function PresetsPanel({ trail, onJump, onPicked }: Props) {
  const t = useT();
  const lang = useLang();
  const { dials, tokens, applyPreset, history, undo, redo } = useTokens();
  const current = activePreset(dials);
  const s = tokens.semantic;
  const list = [APP_PRESET, ...PRESETS.filter((p) => p !== APP_PRESET)];

  return (
    <>
      <h2 className="wb-ph">
        {t("프리셋", "Presets")}
        <span className="wl-ph-n tabular">{PRESETS.length + 1}</span>
      </h2>
      <div className="wb-pb st-left">
        <ul className="wl-list-plain st-presets" aria-label={t("프리셋 목록", "Preset list")}>
          {list.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                className="st-preset"
                aria-pressed={current?.slug === p.slug}
                onClick={() => {
                  applyPreset(p.slug);
                  onPicked();
                }}
              >
                <span className="wl-sw" aria-hidden>
                  {p.swatches.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </span>
                <span className="st-preset-t">
                  <b>{presetName(lang, p.slug, p.name)}</b>
                  <i>{presetNote(lang, p.slug, p.note)}</i>
                </span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="st-preset" aria-pressed={current === null} onClick={onPicked}>
              <span className="wl-sw" aria-hidden>
                {[s.surface.canvas, s.accent.default, s.text.default].map((c, i) => (
                  <i key={i} style={{ background: c }} />
                ))}
              </span>
              <span className="st-preset-t">
                <b>{t("직접 조정", "Custom")}</b>
                <i>{t("지금 다이얼 값 그대로 이어 가요", "Current dial values")}</i>
              </span>
            </button>
          </li>
        </ul>

        <div className="st-log-h">
          <b>{t("되돌리기 기록", "Undo history")}</b>
          <span className="wl-n tabular">{t(`${trail.steps.length - 1}단계`, `${trail.steps.length - 1} steps`)}</span>
        </div>
        <div className="st-log-tools">
          <button type="button" className="wl-tool" onClick={undo} disabled={history.back === 0} title={t("한 단계 되돌리기 (Cmd+Z)", "Undo one step (Cmd+Z)")}>
            {t("되돌리기", "Undo")}
          </button>
          <button type="button" className="wl-tool" onClick={redo} disabled={history.fwd === 0} title={t("한 단계 다시하기 (Cmd+Shift+Z)", "Redo one step (Cmd+Shift+Z)")}>
            {t("다시", "Redo")}
          </button>
        </div>
        {trail.steps.length === 1 ? (
          <p className="wl-muted st-log-empty">{t("아직 바꾼 값이 없어요. 다이얼을 돌리면 여기에 쌓여요", "No changes yet. Turn a dial and they pile up here")}</p>
        ) : (
          <ol className="wl-list-plain st-log" aria-label={t("되돌리기 기록", "Undo history")}>
            {trail.steps
              .map((step, i) => ({ step, i }))
              .reverse()
              .map(({ step, i }) => (
                <li key={`${i}-${step.at}`}>
                  <button type="button" className="st-log-row" aria-current={i === trail.at ? "true" : undefined} data-undone={i > trail.at} onClick={() => onJump(i)} title={t("이 단계로 가기", "Go to this step")}>
                    <i aria-hidden />
                    <span>{lang === "en" ? step.en : step.label}</span>
                    {i > trail.at ? <em>{t("되돌림", "Undone")}</em> : null}
                  </button>
                </li>
              ))}
          </ol>
        )}
      </div>
    </>
  );
}
