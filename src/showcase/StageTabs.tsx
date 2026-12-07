// 작품 영역 위에 꽂힌 프리셋 탭. 탭 하나를 누르면 아래 화면 전체가 그 프리셋으로 다시 칠해져요.
import type { CSSProperties } from "react";
import { APP_PRESET, PRESETS, activePreset } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { setDialOpen } from "./dialView";

const no = (i: number) => String(i + 1).padStart(2, "0");

export function StageTabs() {
  const { dials, tokens, applyPreset } = useTokens();
  const current = activePreset(dials);
  // 고른 탭은 작품 영역과 같은 토큰으로 칠해서 한 장으로 이어 보여요
  const paper = tokens.vars as CSSProperties;
  const custom = current === null;
  // 앱이 처음 여는 프리셋이 맨 앞이에요
  const order = [APP_PRESET, ...PRESETS.filter((p) => p !== APP_PRESET)];
  return (
    <div className="sc-tabs-host">
      <div className="sc-tabs" role="radiogroup" aria-label="프리셋">
        {order.map((p, i) => {
          const on = current?.slug === p.slug;
          return (
            <button key={p.slug} type="button" role="radio" aria-checked={on} className="sc-tab" style={on ? paper : undefined} onClick={() => !on && applyPreset(p.slug)}>
              <span className="sc-tab-no">{no(i)}</span>
              <span>
                <span className="sc-tab-name">{p.name}</span>
                <span className="sc-tab-note">{p.note}</span>
              </span>
              <span className="sc-tab-dots" aria-hidden>
                {p.swatches.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
            </button>
          );
        })}
        <button type="button" role="radio" aria-checked={custom} aria-controls="dial-panel" className="sc-tab" style={custom ? { ...paper, cursor: "pointer" } : undefined} onClick={() => setDialOpen(true)}>
          <span className="sc-tab-no">{no(PRESETS.length)}</span>
          <span>
            <span className="sc-tab-name">직접 조정</span>
            <span className="sc-tab-note">다이얼로 색과 모서리</span>
          </span>
        </button>
      </div>
    </div>
  );
}
