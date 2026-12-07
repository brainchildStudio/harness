import { APP_PRESET, PRESETS, activePreset } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import type { Trail } from "./trail";

type Props = { trail: Trail; onJump: (index: number) => void; onPicked: () => void };

/** 왼쪽 판 「프리셋」. 프리셋 목록과 직접 조정, 되돌리기 기록이에요 */
export function PresetsPanel({ trail, onJump, onPicked }: Props) {
  const { dials, tokens, applyPreset, history, undo, redo } = useTokens();
  const current = activePreset(dials);
  const s = tokens.semantic;
  const list = [APP_PRESET, ...PRESETS.filter((p) => p !== APP_PRESET)];

  return (
    <>
      <h2 className="wb-ph">
        프리셋
        <span className="wl-ph-n tabular">{PRESETS.length + 1}</span>
      </h2>
      <div className="wb-pb st-left">
        <ul className="wl-list-plain st-presets" aria-label="프리셋 목록">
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
                  <b>{p.name}</b>
                  <i>{p.note}</i>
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
                <b>직접 조정</b>
                <i>지금 다이얼 값 그대로 이어 가요</i>
              </span>
            </button>
          </li>
        </ul>

        <div className="st-log-h">
          <b>되돌리기 기록</b>
          <span className="wl-n tabular">{trail.steps.length - 1}단계</span>
        </div>
        <div className="st-log-tools">
          <button type="button" className="wl-tool" onClick={undo} disabled={history.back === 0} title="한 단계 되돌리기 (Cmd+Z)">
            되돌리기
          </button>
          <button type="button" className="wl-tool" onClick={redo} disabled={history.fwd === 0} title="한 단계 다시하기 (Cmd+Shift+Z)">
            다시
          </button>
        </div>
        {trail.steps.length === 1 ? (
          <p className="wl-muted st-log-empty">아직 바꾼 값이 없어요. 다이얼을 돌리면 여기에 쌓여요</p>
        ) : (
          <ol className="wl-list-plain st-log" aria-label="되돌리기 기록">
            {trail.steps
              .map((step, i) => ({ step, i }))
              .reverse()
              .map(({ step, i }) => (
                <li key={`${i}-${step.at}`}>
                  <button type="button" className="st-log-row" aria-current={i === trail.at ? "true" : undefined} data-undone={i > trail.at} onClick={() => onJump(i)} title="이 단계로 가기">
                    <i aria-hidden />
                    <span>{step.label}</span>
                    {i > trail.at ? <em>되돌림</em> : null}
                  </button>
                </li>
              ))}
          </ol>
        )}
      </div>
    </>
  );
}
