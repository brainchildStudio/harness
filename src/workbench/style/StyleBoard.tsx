import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { widgets } from "@/catalog";
import { ACCENT_STEPS, NEUTRAL_STEPS } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Badge, Button, Card, TextField } from "@/ui";
import { useT } from "../i18n";

/** 견본 보드에 올리는 위젯. 큰 고리 차트, 시세, 막대 차트 순이에요 */
const PICKS = ["spending", "watchlist", "cash-flow"];
const COL = 196;
const GAP = 16;

/** 작품 프레임 안의 견본 보드. 다이얼 결과가 한눈에 보이도록 위젯, 기본 컴포넌트 한 줄, 색 램프 한 줄을 모아요 */
export function StyleBoard() {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [h, setH] = useState(0);
  const { tokens } = useTokens();

  // 좁은 폭에서는 두 칸 격자로 접고, 보드 전체를 폭에 맞춰 줄여요
  const cols = avail > 0 && avail < 600 ? 2 : 4;
  const w = cols * COL + (cols - 1) * GAP;
  const scale = avail > 0 ? Math.min(1.5, avail / w) : 1;

  useLayoutEffect(() => {
    const a = host.current;
    const b = body.current;
    if (!a || !b) return;
    const ro = new ResizeObserver(() => {
      setAvail(a.clientWidth);
      setH(b.offsetHeight);
    });
    ro.observe(a);
    ro.observe(b);
    return () => ro.disconnect();
  }, []);

  const picks = PICKS.map((id) => widgets.find((e) => e.id === id)).filter((e) => e !== undefined);
  const s = tokens.semantic;
  return (
    <div ref={host} className="fr-board">
      <div style={{ width: w * scale, height: h * scale }}>
        <div ref={body} className="fr-board-body" style={{ width: w, transform: `scale(${scale})` }}>
          <div className="shelf-grid fr-board-grid" data-cols={cols}>
            {picks.map((e) => (
              <div key={e.id} className="fr-board-cell" data-size={e.size}>
                <Suspense fallback={null}>
                  <e.Component />
                </Suspense>
              </div>
            ))}
          </div>

          <Card title={t("기본 컴포넌트", "Basic components")}>
            <div className="fr-board-row">
              <div className="fr-board-set">
                <Button>{t("송금", "Send")}</Button>
                <Button variant="secondary">{t("취소", "Cancel")}</Button>
                <Button variant="weak">{t("나중에", "Later")}</Button>
              </div>
              <div className="fr-board-set">
                <Badge>{t("기본", "Default")}</Badge>
                <Badge tone="up" dot>
                  +2.31%
                </Badge>
                <Badge tone="down" dot>
                  -1.08%
                </Badge>
                <Badge tone="outline">{t("대기", "Pending")}</Badge>
              </div>
              <div className="fr-board-field">
                <TextField label={t("보낼 금액", "Amount to send")} placeholder="0" suffix={t("원", "KRW")} inputMode="numeric" readOnly />
              </div>
            </div>
          </Card>

          <Card title={t("색 램프", "Color ramps")}>
            <div className="fr-ramp" aria-label={t("브랜드 색 11단계", "Brand color, 11 steps")}>
              {ACCENT_STEPS.map((step, i) => (
                <i key={step} style={{ background: tokens.accent[i] }} title={`${step} ${tokens.accent[i]}`} />
              ))}
            </div>
            <div className="fr-ramp" aria-label={t("중성색 13단계", "Neutral, 13 steps")}>
              {NEUTRAL_STEPS.map((step, i) => (
                <i key={step} style={{ background: tokens.neutral[i] }} title={`${step} ${tokens.neutral[i]}`} />
              ))}
            </div>
            <div className="fr-ramp fr-ramp-roles" aria-label={t("역할 색", "Role colors")}>
              {[s.accent.default, s.accent.secondary, s.trend.up, s.trend.down, s.status.positive, s.status.negative, s.status.warning, ...s.series.fill].map((c, i) => (
                <i key={i} style={{ background: c }} title={c} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
