"use client";

import { StyleProvider } from "@ant-design/cssinjs";
import { App, ConfigProvider } from "antd";
import { createContext, type ReactNode, useContext, useDeferredValue, useEffect, useMemo } from "react";
import type { Tokens } from "@/tokens/engine";
import { renderEmpty } from "@/ui/kit/ui/empty";
import { Icon } from "@/ui/kit/ui/icon";
import { buildAntTheme } from "@/ui/kit/theme";

/** 지금 테마의 밝기. 위젯이 라이트·다크를 알아야 할 때 읽는다. */
export interface KitThemeContextValue {
  isDark: boolean;
}

const KitThemeContext = createContext<KitThemeContextValue | null>(null);

export function useKitTheme(): KitThemeContextValue {
  const ctx = useContext(KitThemeContext);
  if (!ctx) throw new Error("useKitTheme must be used within <KitProvider>");
  return ctx;
}

const ALERT_ICONS = {
  closeIcon: <Icon name="close" />,
  successIcon: <Icon name="success" />,
  infoIcon: <Icon name="info" />,
  warningIcon: <Icon name="warning" />,
  errorIcon: <Icon name="error" />,
  classNames: {
    // Centers the icon on the title's line box, so it follows compact mode.
    icon: "[.ant-alert-with-description_&]:mt-[calc((var(--ant-font-size)*var(--ant-line-height)-1em)*0.5)] [.ant-alert-with-description_&]:me-xs",
    title: "text-base m-0 font-medium",
    description: "text-secondary",
    close:
      "mt-xxs text-icon enabled:hover:text-icon-hover disabled:text-disabled",
  },
} as const;

/**
 * Drawer's close glyph, placed at the end of the header where antd puts it at
 * the start. A Drawer's own `closable` replaces this whole value.
 */
const DRAWER_CONFIG = {
  closeIcon: <Icon name="close" />,
  closable: { placement: "end" },
} as const;

/**
 * Draws Checkbox's indeterminate mark as a rounded line that pops in from the
 * center, sized from the box so it keeps its shape when a theme grows the
 * control, and lifts the check mark to center it inside the kit's thinner
 * border. The label centers on the box, which only moves it when the box is
 * taller than the line. On the provider so it also reaches the checkboxes antd
 * renders inside Table and Transfer.
 */
const CHECKBOX_CONFIG = {
  className: [
    "[&_.ant-checkbox-indeterminate]:after:h-[max(calc(var(--ant-size-xxs)*0.75),calc(var(--ant-font-size-lg)*0.125))]",
    "supports-[height:round(1px,1px)]:[&_.ant-checkbox-indeterminate]:after:h-[round(calc(var(--ant-control-interactive-size)*0.1875),1px)]",
    "[&_.ant-checkbox-indeterminate]:after:w-[calc(var(--ant-control-interactive-size)*0.5)]",
    "[&_.ant-checkbox-indeterminate]:after:rounded-full",
    "[&_.ant-checkbox-indeterminate]:after:transition-none [&_.ant-checkbox-indeterminate]:after:origin-top-left",
    "motion-safe:[&_.ant-checkbox-indeterminate]:after:animate-pop-in",
    "[&_.ant-checkbox:not(.ant-checkbox-indeterminate)]:after:top-[calc(50%-var(--ant-line-width-bold))]",
    "[&_.ant-checkbox-label]:self-center",
  ].join(" "),
} as const;

/**
 * The same fix for Cascader, Tree and TreeSelect, which draw their own checkbox
 * span under their own prefix, so the `checkbox` key above never reaches them.
 */
const CASCADER_CHECKBOX = [
  "[&_.ant-cascader-checkbox-indeterminate]:after:h-[max(calc(var(--ant-size-xxs)*0.75),calc(var(--ant-font-size-lg)*0.125))]",
  "supports-[height:round(1px,1px)]:[&_.ant-cascader-checkbox-indeterminate]:after:h-[round(calc(var(--ant-control-interactive-size)*0.1875),1px)]",
  "[&_.ant-cascader-checkbox-indeterminate]:after:w-[calc(var(--ant-control-interactive-size)*0.5)]",
  "[&_.ant-cascader-checkbox-indeterminate]:after:rounded-full",
  "[&_.ant-cascader-checkbox-indeterminate]:after:transition-none [&_.ant-cascader-checkbox-indeterminate]:after:origin-top-left",
  "motion-safe:[&_.ant-cascader-checkbox-indeterminate]:after:animate-pop-in",
  "[&_.ant-cascader-checkbox:not(.ant-cascader-checkbox-indeterminate)]:after:top-[calc(50%-var(--ant-line-width-bold))]",
].join(" ");

const TREE_CHECKBOX = [
  "[&_.ant-tree-checkbox-indeterminate]:after:h-[max(calc(var(--ant-size-xxs)*0.75),calc(var(--ant-font-size-lg)*0.125))]",
  "supports-[height:round(1px,1px)]:[&_.ant-tree-checkbox-indeterminate]:after:h-[round(calc(var(--ant-control-interactive-size)*0.1875),1px)]",
  "[&_.ant-tree-checkbox-indeterminate]:after:w-[calc(var(--ant-control-interactive-size)*0.5)]",
  "[&_.ant-tree-checkbox-indeterminate]:after:rounded-full",
  "[&_.ant-tree-checkbox-indeterminate]:after:transition-none [&_.ant-tree-checkbox-indeterminate]:after:origin-top-left",
  "motion-safe:[&_.ant-tree-checkbox-indeterminate]:after:animate-pop-in",
  "[&_.ant-tree-checkbox:not(.ant-tree-checkbox-indeterminate)]:after:top-[calc(50%-var(--ant-line-width-bold))]",
].join(" ");

const TREE_SELECT_CHECKBOX = [
  "[&_.ant-select-tree-checkbox-indeterminate]:after:h-[max(calc(var(--ant-size-xxs)*0.75),calc(var(--ant-font-size-lg)*0.125))]",
  "supports-[height:round(1px,1px)]:[&_.ant-select-tree-checkbox-indeterminate]:after:h-[round(calc(var(--ant-control-interactive-size)*0.1875),1px)]",
  "[&_.ant-select-tree-checkbox-indeterminate]:after:w-[calc(var(--ant-control-interactive-size)*0.5)]",
  "[&_.ant-select-tree-checkbox-indeterminate]:after:rounded-full",
  "[&_.ant-select-tree-checkbox-indeterminate]:after:transition-none [&_.ant-select-tree-checkbox-indeterminate]:after:origin-top-left",
  "motion-safe:[&_.ant-select-tree-checkbox-indeterminate]:after:animate-pop-in",
  "[&_.ant-select-tree-checkbox:not(.ant-select-tree-checkbox-indeterminate)]:after:top-[calc(50%-var(--ant-line-width-bold))]",
].join(" ");

const NOTIFICATION_ICONS = {
  closeIcon: <Icon name="close" />,
} as const;

const TOUR_ICONS = {
  closeIcon: <Icon name="close" />,
} as const;

const IMAGE_ICONS = {
  preview: {
    closeIcon: <Icon name="close" />,
  },
} as const;

const CASCADER_ICONS = {
  suffixIcon: <Icon name="chevron-down" />,
  expandIcon: <Icon name="chevron-right" className="rtl:-scale-x-100" />,
  loadingIcon: <Icon name="loading" className="motion-safe:animate-spin" />,
  clearIcon: <Icon name="close" />,
  removeIcon: <Icon name="close" />,
  searchIcon: <Icon name="search" />,
} as const;

const TREE_SELECT_ICONS = {
  // Centered in the switcher box with `absolute inset-0 m-auto`, because
  // Icon's baseline nudge sits it low there. `text-base` keeps it at
  // `fontSize`, where antd shrinks it to 10px without `treeLine`. `tree.tsx`
  // does the same.
  switcherIcon: ({ expanded }: { expanded?: boolean }) => (
    <Icon
      name="chevron-down"
      className={`absolute inset-0 m-auto text-base transition-transform ${expanded ? "" : "-rotate-90 rtl:rotate-90"}`}
    />
  ),
} as const;

const PICKER_ICONS = {
  timePicker: {
    suffixIcon: <Icon name="clock" />,
    clearIcon: <Icon name="close" />,
  },
  datePicker: {
    clearIcon: <Icon name="close" />,
  },
  rangePicker: {
    // No `rtl:-scale-x-100`: antd already mirrors the separator's wrapper in
    // RTL, and a second flip would cancel it.
    separator: <Icon name="arrow-right" />,
  },
} as const;

/**
 * antd draws a borderless field with `border: none` and adds the missing
 * `lineWidth` to its padding. Its `transition: all` then animates the padding
 * while the border changes at once, so switching variants makes the field's
 * height jump by a pixel. Only colors and the shadow animate here, and the
 * border fades in from transparent instead of from the text color.
 */
const BORDERLESS_EDGE = [
  "[transition-property:color,background-color,border-color,box-shadow,outline-color]",
  "[&:is(.ant-input-borderless,.ant-input-affix-wrapper-borderless,.ant-input-number-borderless,.ant-input-number-affix-wrapper-borderless,.ant-mentions-borderless,.ant-picker-borderless)]:border-transparent",
].join(" ");

const TRANSFER_ICONS = {
  selectionsIcon: <Icon name="chevron-down" />,
} as const;

/**
 * Pulls a button's icon half a `sizeXXS` toward the edge it sits at, since a
 * glyph's box carries whitespace a letter does not. Skipped for icon-only and
 * `block` buttons, where antd centers the content and the pull would shift it.
 * Dropped while a spinner collapses, so the margin eases back to zero with it.
 * The collapsing slot holds antd's own spinner, so it is hidden. The loading
 * spinner itself is the pack's, here so antd's own Buttons get it too.
 */
const BUTTON_CONFIG = {
  loadingIcon: <Icon name="loading" />,
  classNames: {
    icon: [
      "[.ant-btn:not(.ant-btn-icon-only):not(.ant-btn-block):not(.ant-btn-icon-end)_&:not(.ant-btn-loading-icon-motion-leave-active)]:-ms-[calc(var(--ant-size-xxs)*0.5)]",
      "[.ant-btn-icon-end:not(.ant-btn-icon-only):not(.ant-btn-block)_&:not(.ant-btn-loading-icon-motion-leave-active)]:-me-[calc(var(--ant-size-xxs)*0.5)]",
      "[&.ant-btn-loading-icon-motion-leave_.anticon]:invisible",
    ].join(" "),
  },
} as const;

const FLOAT_BUTTON_ICONS = {
  floatButton: {
    backTopIcon: <Icon name="chevron-up" />,
  },
  floatButtonGroup: {
    closeIcon: <Icon name="close" />,
  },
} as const;

const FORM_ICONS = {
  tooltip: { icon: <Icon name="help" /> },
  classNames: {
    label:
      "[&:before]:order-1 [&:before]:ms-xxs [&:after]:order-last [&>span]:order-2",
  },
} as const;

const SELECT_ICONS = {
  suffixIcon: <Icon name="chevron-down" />,
  clearIcon: <Icon name="close" />,
  removeIcon: <Icon name="close" />,
  loadingIcon: <Icon name="loading" />,
} as const;

const BREADCRUMB_ICONS = {
  separator: <Icon name="chevron-right" className="rtl:-scale-x-100" />,
  dropdownIcon: <Icon name="chevron-down" className="ms-xxs" />,
} as const;

const INPUT_ICONS = {
  password: {
    iconRender: (visible: boolean) => (
      <Icon name={visible ? "eye" : "eye-off"} />
    ),
  },
  search: { searchIcon: <Icon name="search" /> },
} as const;

const TABS_ICONS = {
  addIcon: <Icon name="plus" />,
  removeIcon: <Icon name="close" />,
} as const;

const COLLAPSE_ICONS = {
  // Under `collapsible` "icon" or "header" the arrow's wrapper is a button of
  // its own, so it takes the label antd gives its own arrow there.
  expandIcon: ({
    isActive,
    collapsible,
  }: {
    isActive?: boolean;
    collapsible?: string;
  }) => (
    <Icon
      name="chevron-right"
      aria-label={
        collapsible === "icon" || collapsible === "header"
          ? isActive
            ? "expanded"
            : "collapsed"
          : undefined
      }
      className={`transition-transform ${isActive ? "rotate-90 rtl:-rotate-90" : ""}`}
    />
  ),
} as const;

/**
 * 루트 제공자. 토큰 엔진의 결과를 antd 테마로 옮기고, `<html>` 에 light/dark 클래스를 단다
 * (Tailwind 의 dark: 변형과 포털용). antd 의 CSS 는 `@layer antd` 에 들어간다.
 */
export function KitProvider({ tokens, children }: { tokens: Tokens; children: ReactNode }) {
  const isDark = tokens.dials.theme === "dark";
  // 슬라이더를 끌 때 antd 의 토큰 재계산이 입력을 막지 않도록 한 박자 늦춘다
  const deferred = useDeferredValue(tokens);
  const theme = useMemo(() => buildAntTheme(deferred), [deferred]);
  const value = useMemo(() => ({ isDark }), [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.classList.toggle("light", !isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
  }, [isDark]);

  return (
    <StyleProvider layer>
      {/* No `cssVar` key: antd generates a unique one per instance, and a fixed
          key would make two roots collide on one selector. */}
      <ConfigProvider
        theme={theme}
        direction="ltr"
        renderEmpty={renderEmpty}
        alert={ALERT_ICONS}
        checkbox={CHECKBOX_CONFIG}
        breadcrumb={BREADCRUMB_ICONS}
        drawer={DRAWER_CONFIG}
        notification={NOTIFICATION_ICONS}
        tour={TOUR_ICONS}
        image={IMAGE_ICONS}
        cascader={{
          ...CASCADER_ICONS,
          classNames: { popup: { root: CASCADER_CHECKBOX } },
        }}
        treeSelect={{
          ...TREE_SELECT_ICONS,
          classNames: { popup: { root: TREE_SELECT_CHECKBOX } },
        }}
        tree={{ className: TREE_CHECKBOX }}
        timePicker={{ ...PICKER_ICONS.timePicker, className: BORDERLESS_EDGE }}
        datePicker={{ ...PICKER_ICONS.datePicker, className: BORDERLESS_EDGE }}
        rangePicker={{
          ...PICKER_ICONS.rangePicker,
          className: BORDERLESS_EDGE,
        }}
        input={{ className: BORDERLESS_EDGE }}
        textArea={{ className: BORDERLESS_EDGE }}
        inputNumber={{ className: BORDERLESS_EDGE }}
        mentions={{ className: BORDERLESS_EDGE }}
        transfer={TRANSFER_ICONS}
        floatButton={FLOAT_BUTTON_ICONS.floatButton}
        floatButtonGroup={FLOAT_BUTTON_ICONS.floatButtonGroup}
        form={FORM_ICONS}
        collapse={{
          ...COLLAPSE_ICONS,
          classNames: {
            icon: "text-xl",
          },
        }}
        inputPassword={INPUT_ICONS.password}
        inputSearch={INPUT_ICONS.search}
        tabs={TABS_ICONS}
        select={{
          ...SELECT_ICONS,
          classNames: {
            suffix: "inline-flex items-center text-base text-text",
            clear: "text-text",
          },
        }}
        button={BUTTON_CONFIG}
        otp={{
          classNames: {
            input: "px-xs [.ant-input-sm]:px-xxs [.ant-input-lg]:px-sm",
          },
        }}
        message={{
          classNames: {
            root: "px-sm py-xs",
          },
        }}
      >
        {/* A real <App> with its div: plain elements inherit `--ant-*` from it,
            and it themes `App.useApp()`'s message, notification and modal. */}
        <App>
          <KitThemeContext.Provider value={value}>
            {children}
          </KitThemeContext.Provider>
        </App>
      </ConfigProvider>
    </StyleProvider>
  );
}
