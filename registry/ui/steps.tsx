"use client";

/*
 * Part of niway-ui (MIT): https://github.com/niway-dev/niway-ui
 *
 * Where someone is in a sequence: a numbered marker per step, checked once it
 * is done. It shows progress and does not navigate; for views to switch between
 * use Tabs. `value` is the position of the current step, from 1; one past the
 * last step means everything is done.
 */

import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { CheckIcon } from "lucide-react";
import * as React from "react";

import { colors, layout, radius, shadows, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  list: {
    display: "flex",
    flexWrap: "wrap",
    fontFamily: typography.fontSans,
    fontSize: 14,
    gap: layout.space3,
    lineHeight: "20px",
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  listVertical: { flexDirection: "column", flexWrap: "nowrap", gap: 0 },
  step: { alignItems: "center", display: "flex", gap: layout.space3 },
  stepVertical: {
    // The connector hangs from the marker of a step, down to the next one.
    alignItems: "flex-start",
    minHeight: { ":last-child": 0, default: 58 },
    position: "relative",
  },
  marker: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.full,
    borderStyle: "solid",
    borderWidth: layout.stepBorderWidth,
    boxSizing: "border-box",
    display: "inline-flex",
    flexShrink: 0,
    fontSize: 13,
    fontWeight: 700,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  markerUpcoming: { backgroundColor: colors.card, color: colors.mutedForeground },
  markerCurrent: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryBorder,
    boxShadow: shadows.stepCurrent,
    color: colors.primaryForeground,
    outlineColor: "Highlight",
    outlineStyle: { "@media (forced-colors: active)": "solid", default: "none" },
    outlineWidth: 2,
  },
  markerDone: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
    color: colors.stepDoneForeground,
  },
  label: { color: colors.foreground, fontWeight: 500 },
  labelCurrent: { fontWeight: typography.weightTitle },
  labelUpcoming: { color: colors.mutedForeground },
  labelVertical: { paddingBlock: 7 },
  connector: {
    backgroundColor: {
      "@media (forced-colors: active)": "CanvasText",
      default: colors.dividerColor,
    },
    flexShrink: 0,
    height: layout.stepBorderWidth,
    width: 36,
  },
  connectorVertical: {
    bottom: 0,
    height: "auto",
    insetInlineStart: `calc(17px - ${layout.stepBorderWidth} / 2)`,
    position: "absolute",
    top: 34,
    width: layout.stepBorderWidth,
  },
  connectorDone: {
    backgroundColor: {
      "@media (forced-colors: active)": "CanvasText",
      default: colors.foreground,
    },
  },
  srOnly: {
    borderWidth: 0,
    clip: "rect(0, 0, 0, 0)",
    height: 1,
    margin: -1,
    overflow: "hidden",
    padding: 0,
    position: "absolute",
    whiteSpace: "nowrap",
    width: 1,
  },
});

type StepsOrientation = "horizontal" | "vertical";
type StepPlace = {
  position: number;
  current: number;
  last: boolean;
  orientation: StepsOrientation;
  doneLabel: string;
};

const StepContext = React.createContext<StepPlace>({
  current: 1,
  doneLabel: "Completed",
  last: true,
  orientation: "horizontal",
  position: 1,
});

export type StepsProps = Omit<React.ComponentProps<"ol">, "className" | "style"> & {
  /** The position of the current step, from 1. */
  value: number;
  orientation?: StepsOrientation;
  /** What a screen reader hears after a finished step. */
  doneLabel?: string;
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const Steps = ({
  value,
  orientation = "horizontal",
  doneLabel = "Completed",
  children,
  style,
  ...props
}: StepsProps) => {
  const steps = React.Children.toArray(children);
  return (
    <ol
      data-orientation={orientation}
      data-slot="steps"
      {...stylex.props(styles.list, orientation === "vertical" && styles.listVertical, style)}
      {...props}
    >
      {steps.map((step, index) => (
        <StepContext.Provider
          key={React.isValidElement(step) ? step.key : index}
          value={{
            current: value,
            doneLabel,
            last: index === steps.length - 1,
            orientation,
            position: index + 1,
          }}
        >
          {step}
        </StepContext.Provider>
      ))}
    </ol>
  );
};

export type StepProps = Omit<React.ComponentProps<"li">, "className" | "style"> & {
  style?: StyleXStyles;
};

const Step = ({ children, style, ...props }: StepProps) => {
  const { position, current, last, orientation, doneLabel } = React.useContext(StepContext);
  const state = position < current ? "done" : position === current ? "current" : "upcoming";
  const vertical = orientation === "vertical";
  return (
    <li
      aria-current={state === "current" ? "step" : undefined}
      data-slot="step"
      data-state={state}
      {...stylex.props(styles.step, vertical && styles.stepVertical, style)}
      {...props}
    >
      <span
        aria-hidden="true"
        {...stylex.props(
          styles.marker,
          state === "done" && styles.markerDone,
          state === "current" && styles.markerCurrent,
          state === "upcoming" && styles.markerUpcoming,
        )}
      >
        {state === "done" ? <CheckIcon size={16} strokeWidth={3} /> : position}
      </span>
      <span
        {...stylex.props(
          styles.label,
          state === "current" && styles.labelCurrent,
          state === "upcoming" && styles.labelUpcoming,
          vertical && styles.labelVertical,
        )}
      >
        {children}
        {state === "done" && <span {...stylex.props(styles.srOnly)}>{`, ${doneLabel}`}</span>}
      </span>
      {!last && (
        <span
          aria-hidden="true"
          data-slot="step-connector"
          {...stylex.props(
            styles.connector,
            vertical && styles.connectorVertical,
            state === "done" && styles.connectorDone,
          )}
        />
      )}
    </li>
  );
};

export { Step, Steps };
