// 토큰 엔진의 결과를 antd 테마(ThemeConfig)로 옮긴다. 색·라운드·글꼴·높이·모션은 엔진이 정하고,
// antd 가 만드는 나머지 토큰(약 500개)은 그 씨앗에서 파생된다.
import { type ThemeConfig, theme as antdTheme } from "antd";
import type { Tokens } from "@/tokens/engine";

const shadow = (dark: boolean) =>
  dark
    ? {
        boxShadowTertiary: "0 0 0 0.5px rgba(255,255,255,0.10), 0 2px 5px 0 rgba(0,0,0,0.32)",
        boxShadowSecondary: "0 0 0 0.5px rgba(255,255,255,0.12), 0 4px 10px -1px rgba(0,0,0,0.4), 0 10px 20px -6px rgba(0,0,0,0.4)",
        boxShadow: "0 0 0 0.5px rgba(255,255,255,0.14), 0 8px 16px -2px rgba(0,0,0,0.44), 0 24px 48px -12px rgba(0,0,0,0.56)",
      }
    : {
        boxShadowTertiary: "0 0 0 0.5px rgba(30,40,60,0.10), 0 2px 5px 0 rgba(30,40,60,0.07)",
        boxShadowSecondary: "0 0 0 0.5px rgba(30,40,60,0.12), 0 4px 10px -1px rgba(30,40,60,0.10), 0 10px 20px -6px rgba(30,40,60,0.10)",
        boxShadow: "0 0 0 0.5px rgba(30,40,60,0.14), 0 8px 16px -2px rgba(30,40,60,0.10), 0 24px 48px -12px rgba(30,40,60,0.18)",
      };

export function buildAntTheme(t: Tokens): ThemeConfig {
  const { semantic: s, dials, motion } = t;
  const dark = dials.theme === "dark";
  const control = parseFloat(t.vars["--antd-control-height"]);
  const off = motion.level === "off";
  const fillTier = dark ? ["rgba(255,255,255,0.18)", "rgba(255,255,255,0.12)", "rgba(255,255,255,0.08)", "rgba(255,255,255,0.04)"] : ["rgba(15,23,42,0.16)", "rgba(15,23,42,0.08)", "rgba(15,23,42,0.05)", "rgba(15,23,42,0.025)"];

  return {
    algorithm: [dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm],
    hashed: false,
    cssVar: undefined,
    token: {
      colorPrimary: s.accent.default,
      colorBgBase: s.surface.raised,
      colorTextBase: s.text.default,
      colorBgLayout: s.surface.canvas,
      colorBgContainer: s.surface.raised,
      colorBgElevated: s.surface.raised,
      colorText: s.text.default,
      colorTextHeading: s.text.default,
      colorTextSecondary: s.text.muted,
      colorTextTertiary: s.text.subtle,
      colorTextQuaternary: s.text.subtle,
      colorTextDescription: s.text.muted,
      colorTextLabel: s.text.muted,
      colorBorder: s.line.strong,
      colorBorderSecondary: s.line.default,
      colorSplit: s.line.default,
      colorFill: fillTier[0],
      colorFillSecondary: fillTier[1],
      colorFillTertiary: fillTier[2],
      colorFillQuaternary: fillTier[3],
      colorSuccess: s.status.positive,
      colorError: s.status.negative,
      colorWarning: s.status.warning,
      colorInfo: s.accent.text,
      colorLink: s.accent.text,
      colorSuccessText: s.status.positive,
      colorErrorText: s.status.negative,
      colorWarningText: s.status.warning,
      borderRadius: dials.radius,
      lineWidth: 1,
      lineWidthBold: 2,
      fontFamily: t.vars["--font-body"],
      fontSize: 14,
      fontSizeLabel: 13,
      fontWeightStrong: 600,
      controlHeight: control,
      sizePopupArrow: 14,
      cursorInteractive: "default",
      motion: !off,
      motionDurationFast: `${motion.d1 / 1000}s`,
      motionDurationMid: `${motion.d2 / 1000}s`,
      motionDurationSlow: `${motion.d3 / 1000}s`,
      // 차트 시리즈 색: 위젯이 --ant-color-chart-multi-N 로 읽는다
      colorChartMulti1: s.series.fill[0],
      colorChartMulti2: s.series.fill[1],
      colorChartMulti3: s.series.fill[2],
      colorChartMulti4: s.series.fill[3],
      colorChartMulti5: s.series.fill[4],
      colorChartMulti6: s.series.fill[5],
      colorChartMulti7: s.series.fill[0],
      colorChartMulti8: s.series.fill[1],
      colorChartMulti9: s.series.fill[2],
      colorChartMulti10: s.series.fill[3],
      colorChartMulti11: s.series.fill[4],
      colorChartMulti12: s.series.fill[5],
      colorChartMultiStrong1: s.series.text[0],
      colorChartMultiStrong2: s.series.text[1],
      colorChartMultiStrong3: s.series.text[2],
      colorChartMultiStrong4: s.series.text[3],
      colorChartMultiStrong5: s.series.text[4],
      colorChartMultiStrong6: s.series.text[5],
      colorChartMultiStrong7: s.series.text[0],
      colorChartMultiStrong8: s.series.text[1],
      colorChartMultiStrong9: s.series.text[2],
      colorChartMultiStrong10: s.series.text[3],
      colorChartMultiStrong11: s.series.text[4],
      colorChartMultiStrong12: s.series.text[5],
      colorChartGrid: s.line.default,
      colorChartAxis: s.line.strong,
      colorChartLabel: s.text.subtle,
      colorChartText: s.text.muted,
      colorChartPositive: s.trend.up,
      colorChartNegative: s.trend.down,
      ...shadow(dark),
    },
    components: {
      Button: { primaryShadow: "none", defaultShadow: "none", dangerShadow: "none", paddingInline: 14, fontWeight: 600, contentFontSizeSM: 12, iconGap: 6 },
      Switch: { trackMinWidth: 44, trackMinWidthSM: 28 },
      Badge: { textFontSize: 11, textFontSizeSM: 10, lineWidth: 2, paddingInline: 6 },
      Card: { bodyPadding: 16, headerPadding: 16, headerHeight: 40, headerFontSize: 14, bodyPaddingSM: 12, headerPaddingSM: 12, headerHeightSM: 32, headerFontSizeSM: 14 },
      Tag: { borderRadiusSM: 6 },
      Tabs: { lineWidthBold: 2, horizontalItemGutter: 24 },
      Select: { controlItemBgActive: "transparent", optionSelectedBg: "transparent", optionSelectedFontWeight: 400 },
      Progress: { defaultColor: s.accent.default },
    },
  };
}
