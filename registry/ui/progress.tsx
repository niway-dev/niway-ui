"use client";

/*
 * Part of niway-ui (MIT): https://github.com/niway-dev/niway-ui
 *
 * How far a task has come, on Base UI Progress. Give it a name with a
 * <ProgressLabel> inside or with `aria-label`. `value={null}` means the length
 * is unknown: a short bar travels along the track, or fills it faintly under
 * reduced motion.
 */

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";

import { colors, layout, motion, radius, typography } from "@/lib/tokens.stylex";

const travel = stylex.keyframes({
  from: { insetInlineStart: "-40%" },
  to: { insetInlineStart: "100%" },
});

const styles = stylex.create({
  root: {
    columnGap: layout.space3,
    display: "grid",
    fontFamily: typography.fontSans,
    fontSize: 13,
    gridTemplateColumns: "minmax(0, 1fr) auto",
    lineHeight: "20px",
    rowGap: layout.space2,
    width: "100%",
  },
  label: { color: colors.foreground, fontWeight: 500 },
  value: {
    color: colors.mutedForeground,
    fontVariantNumeric: "tabular-nums",
    gridColumnStart: 2,
  },
  track: {
    backgroundColor: colors.progressTrack,
    borderColor: {
      "@media (forced-colors: active)": "CanvasText",
      default: colors.border,
    },
    borderRadius: radius.progress,
    borderStyle: "solid",
    borderWidth: {
      "@media (forced-colors: active)": 1,
      default: layout.progressBorderWidth,
    },
    boxSizing: "border-box",
    gridColumn: "1 / -1",
    height: layout.progressHeight,
    overflow: "hidden",
    position: "relative",
  },
  indicator: {
    backgroundColor: {
      "@media (forced-colors: active)": "Highlight",
      default: colors.progressFill,
    },
    backgroundImage: {
      "@media (forced-colors: active)": "none",
      default: layout.progressFillImage,
    },
    // The edge of the fill, in a theme that outlines the track; at 100% the track draws it.
    borderInlineEndColor: colors.border,
    borderInlineEndStyle: "solid",
    borderInlineEndWidth: {
      "[data-complete]": 0,
      default: layout.progressBorderWidth,
    },
    boxSizing: "border-box",
    forcedColorAdjust: "none",
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationSlow,
    },
    transitionProperty: "width",
    transitionTimingFunction: motion.easeStandard,
  },
  // A zero-width box would still draw its border.
  empty: { borderInlineEndWidth: 0 },
  indeterminate: {
    animationDuration: "1.4s",
    animationIterationCount: "infinite",
    animationName: {
      "@media (prefers-reduced-motion: reduce)": "none",
      default: travel,
    },
    animationTimingFunction: "ease-in-out",
    insetBlock: 0,
    insetInlineStart: 0,
    opacity: {
      "@media (prefers-reduced-motion: reduce)": 0.4,
      default: 1,
    },
    position: "absolute",
    width: {
      "@media (prefers-reduced-motion: reduce)": "100%",
      default: "40%",
    },
  },
});

export type ProgressProps = Omit<ProgressPrimitive.Root.Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const Progress = ({ children, style, ...props }: ProgressProps) => (
  <ProgressPrimitive.Root data-slot="progress" {...stylex.props(styles.root, style)} {...props}>
    {children}
    <ProgressPrimitive.Track data-slot="progress-track" {...stylex.props(styles.track)}>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        {...stylex.props(
          styles.indicator,
          props.value === (props.min ?? 0) && styles.empty,
          props.value === null && styles.indeterminate,
        )}
      />
    </ProgressPrimitive.Track>
  </ProgressPrimitive.Root>
);

export type ProgressLabelProps = Omit<ProgressPrimitive.Label.Props, "className" | "style"> & {
  style?: StyleXStyles;
};

const ProgressLabel = ({ style, ...props }: ProgressLabelProps) => (
  <ProgressPrimitive.Label
    data-slot="progress-label"
    {...stylex.props(styles.label, style)}
    {...props}
  />
);

export type ProgressValueProps = Omit<ProgressPrimitive.Value.Props, "className" | "style"> & {
  style?: StyleXStyles;
};

const ProgressValue = ({ style, ...props }: ProgressValueProps) => (
  <ProgressPrimitive.Value
    data-slot="progress-value"
    {...stylex.props(styles.value, style)}
    {...props}
  />
);

export { Progress, ProgressLabel, ProgressValue };
