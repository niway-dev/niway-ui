"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * See NOTICE at the repository root.
 */

import { Select as SelectPrimitive } from "@base-ui/react/select";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import type * as React from "react";

import { colors, layout, motion, radius, typography } from "@/lib/tokens.stylex";
import { popupStyles, usePopupLayer } from "@/lib/popup";

const styles = stylex.create({
  trigger: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderColor: {
      "[data-popup-open]": colors.ring,
      ":focus-visible": colors.ring,
      ":hover": colors.ring,
      default: colors.input,
    },
    borderRadius: radius.md,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    boxShadow: {
      ":focus-visible": `0 0 0 3px color-mix(in oklab, ${colors.ring} 50%, transparent)`,
      default: null,
    },
    color: colors.foreground,
    cursor: {
      ":disabled": "not-allowed",
      "[data-disabled]": "not-allowed",
      default: "pointer",
    },
    display: "flex",
    fontFamily: typography.fontSans,
    fontSize: 13,
    gap: 6,
    justifyContent: "space-between",
    lineHeight: "20px",
    opacity: {
      ":disabled": 0.5,
      "[data-disabled]": 0.5,
      default: 1,
    },
    outline: "none",
    paddingBlock: 0,
    paddingInline: layout.space3,
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, border-color, box-shadow",
    transitionTimingFunction: motion.easeStandard,
    userSelect: "none",
    whiteSpace: "nowrap",
    width: "100%",
  },
  triggerDefault: {
    height: 32,
  },
  triggerSm: {
    borderRadius: radius.sm,
    fontSize: 12,
    height: 28,
  },
  triggerInvalid: {
    borderColor: {
      "[data-popup-open]": colors.destructive,
      ":focus-visible": colors.destructive,
      ":hover": colors.destructive,
      default: colors.destructive,
    },
    boxShadow: {
      ":focus-visible": `0 0 0 3px color-mix(in oklab, ${colors.destructive} 40%, transparent)`,
      default: null,
    },
  },
  triggerIcon: {
    alignItems: "center",
    color: colors.mutedForeground,
    display: "inline-flex",
    flexShrink: 0,
    justifyContent: "center",
    pointerEvents: "none",
  },
  value: {
    display: "flex",
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    textAlign: "left",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  positioner: {
    isolation: "isolate",
    outline: "none",
  },
  content: {
    isolation: "isolate",
    maxHeight: "var(--available-height)",
    minWidth: "9rem",
    // A select popup fades only: Base UI measures an aligned popup (the default
    // overlaps the trigger) and owns its transform origin, so a scale would
    // skew the measurement.
    opacity: {
      "[data-ending-style]": 0,
      "[data-starting-style]": 0,
      default: 1,
    },
    overflowX: "hidden",
    overflowY: "auto",
    position: "relative",
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": motion.durationFast,
      default: motion.durationBase,
    },
    transitionProperty: "opacity",
    transitionTimingFunction: motion.easeStandard,
    width: "var(--anchor-width)",
  },
  list: {
    boxSizing: "border-box",
    padding: layout.space1,
  },
  group: {
    scrollMarginBlock: layout.space1,
  },
  itemText: {
    alignItems: "center",
    display: "flex",
    flex: 1,
    gap: layout.space2,
    minWidth: 0,
    whiteSpace: "nowrap",
  },
  itemIndicator: {
    alignItems: "center",
    color: colors.primary,
    display: "flex",
    height: 16,
    justifyContent: "center",
    pointerEvents: "none",
    position: "absolute",
    right: layout.space2,
    width: 16,
  },
  scrollButton: {
    alignItems: "center",
    backgroundColor: colors.popover,
    cursor: "default",
    display: "flex",
    justifyContent: "center",
    paddingBlock: layout.space1,
    position: "relative",
    width: "100%",
    zIndex: 10,
  },
  scrollButtonDown: {
    bottom: 0,
  },
  scrollButtonUp: {
    top: 0,
  },
});

const Select = SelectPrimitive.Root;

type SelectProps<
  Value = unknown,
  Multiple extends boolean | undefined = boolean | undefined,
> = SelectPrimitive.Root.Props<Value, Multiple>;

type SelectGroupProps = Omit<SelectPrimitive.Group.Props, "className" | "style"> & {
  style?: StyleXStyles;
};

const SelectGroup = ({ style, ...props }: SelectGroupProps) => (
  <SelectPrimitive.Group
    data-slot="select-group"
    {...stylex.props(styles.group, style)}
    {...props}
  />
);

type SelectValueProps = Omit<SelectPrimitive.Value.Props, "className" | "style"> & {
  style?: StyleXStyles;
};

const SelectValue = ({ style, ...props }: SelectValueProps) => (
  <SelectPrimitive.Value
    data-slot="select-value"
    {...stylex.props(styles.value, style)}
    {...props}
  />
);

type SelectTriggerProps = Omit<SelectPrimitive.Trigger.Props, "className" | "style"> & {
  style?: StyleXStyles;
  size?: "sm" | "default";
  /** The chevron; lucide `ChevronDownIcon` at 16 px by default. */
  icon?: React.ReactNode;
};

const SelectTrigger = ({
  size = "default",
  icon,
  children,
  style,
  ...props
}: SelectTriggerProps) => {
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true";
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      {...stylex.props(
        styles.trigger,
        size === "sm" ? styles.triggerSm : styles.triggerDefault,
        invalid && styles.triggerInvalid,
        style,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon data-slot="select-icon" {...stylex.props(styles.triggerIcon)}>
        {icon ?? <ChevronDownIcon size={16} aria-hidden="true" />}
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
};

type SelectScrollUpButtonProps = Omit<
  React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>,
  "className" | "style"
> & {
  style?: StyleXStyles;
  icon?: React.ReactNode;
};

const SelectScrollUpButton = ({ style, icon, ...props }: SelectScrollUpButtonProps) => (
  <SelectPrimitive.ScrollUpArrow
    data-slot="select-scroll-up-button"
    {...stylex.props(styles.scrollButton, styles.scrollButtonUp, style)}
    {...props}
  >
    {icon ?? <ChevronUpIcon size={16} aria-hidden="true" />}
  </SelectPrimitive.ScrollUpArrow>
);

type SelectScrollDownButtonProps = Omit<
  React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>,
  "className" | "style"
> & {
  style?: StyleXStyles;
  icon?: React.ReactNode;
};

const SelectScrollDownButton = ({ style, icon, ...props }: SelectScrollDownButtonProps) => (
  <SelectPrimitive.ScrollDownArrow
    data-slot="select-scroll-down-button"
    {...stylex.props(styles.scrollButton, styles.scrollButtonDown, style)}
    {...props}
  >
    {icon ?? <ChevronDownIcon size={16} aria-hidden="true" />}
  </SelectPrimitive.ScrollDownArrow>
);

type SelectContentProps = Omit<SelectPrimitive.Popup.Props, "className" | "style"> &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {
    style?: StyleXStyles;
    /** Where the portal mounts; pass an element to keep a scoped theme's tokens. */
    container?: SelectPrimitive.Portal.Props["container"];
  };

const SelectContent = ({
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  style,
  container,
  ...props
}: SelectContentProps) => {
  const layer = usePopupLayer();
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        {...stylex.props(styles.positioner, layer)}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          {...stylex.props(popupStyles.surface, popupStyles.menuShape, styles.content, style)}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List {...stylex.props(styles.list)}>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
};

type SelectLabelProps = Omit<SelectPrimitive.GroupLabel.Props, "className" | "style"> & {
  style?: StyleXStyles;
};

const SelectLabel = ({ style, ...props }: SelectLabelProps) => (
  <SelectPrimitive.GroupLabel
    data-slot="select-label"
    {...stylex.props(popupStyles.optionLabel, style)}
    {...props}
  />
);

type SelectItemProps = Omit<SelectPrimitive.Item.Props, "className" | "style"> & {
  style?: StyleXStyles;
  /** The selected check mark; lucide `CheckIcon` at 16 px by default. */
  indicatorIcon?: React.ReactNode;
};

const SelectItem = ({ children, style, indicatorIcon, ...props }: SelectItemProps) => (
  <SelectPrimitive.Item
    data-slot="select-item"
    {...stylex.props(popupStyles.option, style)}
    {...props}
  >
    <SelectPrimitive.ItemText {...stylex.props(styles.itemText)}>
      {children}
    </SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator
      data-slot="select-item-indicator"
      {...stylex.props(styles.itemIndicator)}
    >
      {indicatorIcon ?? <CheckIcon size={16} aria-hidden="true" />}
    </SelectPrimitive.ItemIndicator>
  </SelectPrimitive.Item>
);

type SelectSeparatorProps = Omit<SelectPrimitive.Separator.Props, "className" | "style"> & {
  style?: StyleXStyles;
};

const SelectSeparator = ({ style, ...props }: SelectSeparatorProps) => (
  <SelectPrimitive.Separator
    data-slot="select-separator"
    {...stylex.props(popupStyles.separator, style)}
    {...props}
  />
);

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};

export type {
  SelectContentProps,
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectProps,
  SelectScrollDownButtonProps,
  SelectScrollUpButtonProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectValueProps,
};
