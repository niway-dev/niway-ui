"use client";

/*
 * Part of niway-ui (MIT): https://github.com/niway-dev/niway-ui
 *
 * A slider on Base UI Slider: one value or a range, with an optional
 * SliderLabel and SliderValue above the track. Each thumb wraps a visually
 * hidden range input that takes keyboard focus, so focus is drawn with
 * `:has(:focus-visible)` on the thumb.
 *
 * A root `aria-label` names the group and the thumbs, because Base UI leaves
 * the inputs unnamed otherwise. A SliderLabel names a single thumb by itself;
 * give a range `thumbLabels` so every thumb has its own name. Mark it invalid
 * with `<Field invalid>`; `aria-invalid` on the root only draws it.
 *
 * Thumb alignment stays centered, so the control is padded by half a thumb plus
 * its shadow and nothing sticks out of the container. Focus is an outline, which
 * leaves the theme's thumb shadow in place. Forced colors keeps an outlined
 * track, a Highlight fill, a visible thumb and a visible focus outline.
 */

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { colors, layout, motion, radius, shadows, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: "column",
    fontFamily: typography.fontSans,
    fontSize: 13,
    gap: layout.space2,
    lineHeight: "20px",
    width: "100%",
  },
  vertical: {
    alignItems: "center",
    height: 160,
    width: "fit-content",
  },
  header: {
    alignItems: "baseline",
    columnGap: layout.space3,
    display: "flex",
    justifyContent: "space-between",
  },
  label: {
    color: colors.foreground,
    fontWeight: 500,
  },
  value: {
    color: colors.mutedForeground,
    fontVariantNumeric: "tabular-nums",
    marginInlineStart: "auto",
  },
  control: {
    alignItems: "center",
    boxSizing: "border-box",
    cursor: {
      "[data-disabled]": "not-allowed",
      default: "pointer",
    },
    display: "flex",
    minHeight: `max(24px, calc(${layout.sliderThumbSize} + 6px))`,
    opacity: {
      "[data-disabled]": 0.5,
      default: 1,
    },
    // The centered thumb hangs half over each end; 3px keeps its shadow inside too.
    paddingInline: `calc(${layout.sliderThumbSize} / 2 + 3px)`,
    touchAction: "none",
    width: "100%",
  },
  controlVertical: {
    alignItems: "stretch",
    flexGrow: 1,
    justifyContent: "center",
    paddingBlock: `calc(${layout.sliderThumbSize} / 2 + 3px)`,
    width: "fit-content",
  },
  track: {
    backgroundColor: {
      default: colors.sliderTrack,
      "@media (forced-colors: active)": "Canvas",
    },
    borderColor: {
      default: colors.border,
      "@media (forced-colors: active)": "CanvasText",
    },
    borderRadius: radius.full,
    borderStyle: "solid",
    borderWidth: {
      default: layout.sliderTrackBorderWidth,
      "@media (forced-colors: active)": 1,
    },
    boxSizing: "border-box",
    height: layout.sliderTrackHeight,
    position: "relative",
    width: "100%",
  },
  trackVertical: {
    height: "auto",
    width: layout.sliderTrackHeight,
  },
  indicator: {
    backgroundColor: {
      default: colors.sliderFill,
      "@media (forced-colors: active)": {
        "[data-disabled]": "GrayText",
        default: "Highlight",
      },
    },
    borderRadius: radius.full,
    boxSizing: "border-box",
  },
  thumb: {
    backgroundColor: {
      default: colors.sliderThumbBackground,
      "@media (forced-colors: active)": "Canvas",
    },
    borderColor: {
      "[data-invalid][data-invalid]": colors.destructive,
      default: colors.sliderThumbBorder,
      "@media (forced-colors: active)": {
        // Three selectors, so that disabled wins over the invalid key above.
        "[data-disabled][data-disabled][data-disabled]": "GrayText",
        default: "CanvasText",
      },
    },
    borderRadius: radius.sliderThumb,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    boxShadow: {
      "@media (forced-colors: active)": "none",
      default: shadows.sliderThumb,
    },
    boxSizing: "border-box",
    cursor: {
      "[data-disabled]": "not-allowed",
      default: "pointer",
    },
    height: layout.sliderThumbSize,
    outlineColor: {
      "[data-invalid][data-invalid]": colors.destructive,
      "@media (forced-colors: active)": {
        // The invalid key above outranks a plain default, so it is repeated here.
        "[data-invalid][data-invalid]": "Highlight",
        default: "Highlight",
      },
      default: colors.ring,
    },
    outlineOffset: 2,
    outlineStyle: {
      ":has(:focus-visible)": "solid",
      default: "none",
      "@media (forced-colors: active)": {
        ":has(:focus-visible)": "solid",
        default: "none",
      },
    },
    outlineWidth: 2,
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, border-color, box-shadow",
    transitionTimingFunction: motion.easeStandard,
    width: layout.sliderThumbSize,
  },
});

export type SliderProps<Value extends number | readonly number[] = number> = Omit<
  SliderPrimitive.Root.Props<Value>,
  "className" | "style" | "children"
> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
  /** SliderLabel and SliderValue, placed above the track. */
  children?: ReactNode;
  /** One accessible name per thumb in a range slider. */
  thumbLabels?: readonly string[];
};

function Slider<Value extends number | readonly number[] = number>({
  children,
  defaultValue,
  orientation = "horizontal",
  style,
  thumbLabels,
  value,
  "aria-label": ariaLabel,
  ...props
}: SliderProps<Value>) {
  const current = value ?? defaultValue;
  const thumbCount = Array.isArray(current) ? current.length : 1;
  const explicitlyInvalid = props["aria-invalid"] === true || props["aria-invalid"] === "true";

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      aria-label={ariaLabel}
      defaultValue={defaultValue}
      orientation={orientation}
      value={value}
      {...stylex.props(styles.root, orientation === "vertical" && styles.vertical, style)}
      {...props}
    >
      {children ? (
        <div data-slot="slider-header" {...stylex.props(styles.header)}>
          {children}
        </div>
      ) : null}
      <SliderPrimitive.Control
        data-slot="slider-control"
        {...stylex.props(styles.control, orientation === "vertical" && styles.controlVertical)}
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          {...stylex.props(styles.track, orientation === "vertical" && styles.trackVertical)}
        >
          {/*
           * Base UI sizes the indicator with an inline `inherit`, which takes the
           * track's border box and spills out of an outlined track.
           */}
          <SliderPrimitive.Indicator
            data-slot="slider-indicator"
            {...stylex.props(styles.indicator)}
            style={orientation === "vertical" ? { width: "100%" } : { height: "100%" }}
          />
          {Array.from({ length: thumbCount }, (_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={index}
              data-slot="slider-thumb"
              aria-label={thumbLabels?.[index] ?? ariaLabel}
              {...(explicitlyInvalid ? { "data-invalid": "" } : {})}
              {...stylex.props(styles.thumb)}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export type SliderLabelProps = Omit<SliderPrimitive.Label.Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const SliderLabel = ({ style, ...props }: SliderLabelProps) => (
  <SliderPrimitive.Label
    data-slot="slider-label"
    {...stylex.props(styles.label, style)}
    {...props}
  />
);

export type SliderValueProps = Omit<SliderPrimitive.Value.Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const SliderValue = ({ style, ...props }: SliderValueProps) => (
  <SliderPrimitive.Value
    data-slot="slider-value"
    {...stylex.props(styles.value, style)}
    {...props}
  />
);

export { Slider, SliderLabel, SliderValue };
