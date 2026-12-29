"use client";

/*
 * Part of niway-ui (MIT): https://github.com/niway-dev/niway-ui
 *
 * A single choice that opens in a drawer on a phone and in the Select popup on
 * a wider screen, from one list of items. A popup anchored to a field is cramped
 * under a thumb; a drawer gives every option a full row and room to explain it.
 *
 * The trigger is a combobox in both modes, so its name comes from `aria-label`,
 * `aria-labelledby` or a <label htmlFor>, and its text is the chosen option. In
 * the drawer the options are a listbox: arrows, Home, End and typing move, Enter
 * or Space picks.
 */

import { useMediaQuery } from "@base-ui/react/unstable-use-media-query";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import * as React from "react";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
} from "@/components/ui/drawer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fieldControlStyles } from "@/lib/field-control";
import { popupStyles } from "@/lib/popup";
import { colors, layout, motion, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  trigger: {
    // The chevron is a child, so the open state reaches it through a variable.
    "--drawer-select-icon-turn": {
      "[data-popup-open]": "180deg",
      default: "0deg",
    },
    alignItems: "center",
    cursor: {
      ":disabled": "not-allowed",
      default: "pointer",
    },
    display: "flex",
    gap: 6,
    height: layout.controlHeight,
    justifyContent: "space-between",
    paddingBlock: 0,
    paddingInline: layout.space3,
    textAlign: "start",
    userSelect: "none",
  },
  value: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  placeholder: { color: colors.mutedForeground },
  chevron: {
    color: colors.mutedForeground,
    flexShrink: 0,
    transform: "rotate(var(--drawer-select-icon-turn))",
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "transform",
    transitionTimingFunction: motion.easeStandard,
  },
  popup: { minWidth: "min(18rem, calc(100vw - 2rem))" },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space1,
    // Lines the option text up with the title, and leaves room for the focus outline.
    marginInline: `calc(-1 * ${layout.space2})`,
    minHeight: 0,
    outline: "none",
    overflowY: "auto",
    overscrollBehavior: "contain",
  },
  option: {
    cursor: {
      "[data-disabled]": "not-allowed",
      default: "pointer",
    },
    flexShrink: 0,
    minHeight: 48,
    outlineColor: colors.ring,
    outlineOffset: -2,
    outlineStyle: {
      ":focus-visible": "solid",
      default: "none",
    },
    outlineWidth: 2,
  },
  text: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    minWidth: 0,
    whiteSpace: "normal",
  },
  label: { fontWeight: typography.weightTab },
  // The row's own colour at a lower strength, so it holds on a filled row too.
  description: {
    color: "color-mix(in oklab, currentColor 78%, transparent)",
    fontSize: 12,
    lineHeight: "16px",
  },
  check: {
    color: colors.optionIndicator,
    flexShrink: 0,
    position: "absolute",
    right: layout.space2,
  },
});

export type DrawerSelectItem = {
  value: string;
  label: string;
  /** A second line that helps to choose. */
  description?: string;
  disabled?: boolean;
};

export type DrawerSelectProps = {
  items: readonly DrawerSelectItem[];
  /** The chosen value, or `null` for none. Use `defaultValue` for uncontrolled. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** The heading of the drawer. */
  title: string;
  /** A line under the heading of the drawer. */
  description?: string;
  placeholder?: string;
  /**
   * `auto` opens the drawer below 640px and the Select popup above; `drawer`
   * always opens the drawer.
   */
  mode?: "auto" | "drawer";
  /** Submits the value with the form. */
  name?: string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  /** The accessible name of the drawer's close button. */
  closeLabel?: string;
  /** Where the portal mounts; pass an element to keep a scoped theme's tokens. */
  container?: DrawerContentProps["container"];
  /** Overrides for the trigger. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

/** Both lines name the option, so its name holds all the text on screen. */
function OptionText({ item }: { item: DrawerSelectItem }) {
  return (
    <span {...stylex.props(styles.text)}>
      <span {...stylex.props(item.description !== undefined && styles.label)}>{item.label}</span>{" "}
      {item.description !== undefined && (
        <span {...stylex.props(styles.description)}>{item.description}</span>
      )}
    </span>
  );
}

type OptionsProps = {
  items: readonly DrawerSelectItem[];
  label: string;
  value: string | null;
  /** The option that takes focus when the drawer opens. */
  startRef: React.RefObject<HTMLDivElement | null>;
  onPick: (value: string) => void;
};

function Options({ items, label, value, startRef, onPick }: OptionsProps) {
  const enabled = items.filter((item) => item.disabled !== true);
  const start = enabled.find((item) => item.value === value) ?? enabled[0];
  const [active, setActive] = React.useState(start?.value);
  const nodes = React.useRef(new Map<string, HTMLDivElement>());
  const typed = React.useRef({ at: 0, text: "" });

  const focus = (item: DrawerSelectItem | undefined) => {
    if (item !== undefined) nodes.current.get(item.value)?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const index = enabled.findIndex((item) => item.value === active);
    const typing = event.timeStamp - typed.current.at < 500 && typed.current.text !== "";
    const target = {
      ArrowDown: enabled[Math.min(index + 1, enabled.length - 1)],
      ArrowUp: enabled[Math.max(index - 1, 0)],
      End: enabled.at(-1),
      Home: enabled[0],
    }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      // Moving ends the search, so the next space picks instead of adding to it.
      typed.current = { at: 0, text: "" };
      focus(target);
    } else if (event.key === "Enter" || (event.key === " " && !typing)) {
      event.preventDefault();
      if (active !== undefined) onPick(active);
    } else if (event.key.length === 1) {
      event.preventDefault();
      const text = (typing ? typed.current.text : "") + event.key.toLocaleLowerCase();
      typed.current = { at: event.timeStamp, text };
      // One letter moves on to the next match; more letters refine the current one.
      const from = text.length === 1 ? index + 1 : Math.max(index, 0);
      const order = [...enabled.slice(from), ...enabled.slice(0, from)];
      focus(order.find((item) => item.label.toLocaleLowerCase().startsWith(text)));
    }
  };

  return (
    <div
      aria-label={label}
      data-slot="drawer-select-list"
      role="listbox"
      tabIndex={-1}
      {...stylex.props(styles.list)}
    >
      {items.map((item) => {
        const selected = item.value === value;
        const disabled = item.disabled === true;
        return (
          <div
            key={item.value}
            ref={(node) => {
              if (node === null) nodes.current.delete(item.value);
              else nodes.current.set(item.value, node);
              if (item === start) startRef.current = node;
            }}
            aria-disabled={disabled || undefined}
            aria-selected={selected}
            data-disabled={disabled ? "" : undefined}
            data-highlighted={!disabled && item.value === active ? "" : undefined}
            data-selected={selected ? "" : undefined}
            data-slot="drawer-select-option"
            onClick={disabled ? undefined : () => onPick(item.value)}
            onKeyDown={onKeyDown}
            onFocus={disabled ? undefined : () => setActive(item.value)}
            onPointerMove={
              disabled
                ? undefined
                : (event) => {
                    if (event.pointerType === "mouse" && item.value !== active) {
                      event.currentTarget.focus({ preventScroll: true });
                    }
                  }
            }
            role="option"
            tabIndex={!disabled && item.value === active ? 0 : -1}
            {...stylex.props(popupStyles.option, styles.option)}
          >
            <OptionText item={item} />
            {selected && (
              <CheckIcon
                size={18}
                strokeWidth={3}
                aria-hidden="true"
                {...stylex.props(styles.check)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

const DrawerSelect = ({
  items,
  value: controlled,
  defaultValue = null,
  onValueChange,
  title,
  description,
  placeholder = "Choose one",
  mode = "auto",
  name,
  closeLabel,
  container,
  style,
  ...trigger
}: DrawerSelectProps) => {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [own, setOwn] = React.useState(defaultValue);
  const startRef = React.useRef<HTMLDivElement | null>(null);
  // The server cannot measure the screen, so it renders the popup trigger, which looks the same.
  const wide = useMediaQuery("(min-width: 640px)", { defaultMatches: true });

  const value = controlled === undefined ? own : controlled;
  const pick = (next: string) => {
    setOwn(next);
    if (next !== value) onValueChange?.(next);
  };

  if (mode === "auto" && wide) {
    // The popup replaces an open drawer, which must not come back on a narrow screen.
    if (open) setOpen(false);
    return (
      <Select
        disabled={trigger.disabled}
        items={items}
        name={name}
        onValueChange={(next) => {
          if (next !== null) pick(next);
        }}
        value={value}
      >
        <SelectTrigger data-slot="drawer-select-trigger" style={style} {...trigger}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          container={container}
          style={items.some((item) => item.description !== undefined) && styles.popup}
        >
          {items.map((item) => (
            <SelectItem
              key={item.value}
              disabled={item.disabled}
              label={item.label}
              value={item.value}
            >
              <OptionText item={item} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  const chosen = items.find((item) => item.value === value);
  return (
    <Drawer onOpenChange={setOpen} open={open}>
      <DrawerTrigger
        aria-controls={open ? `${id}-drawer` : undefined}
        aria-expanded={open}
        data-slot="drawer-select-trigger"
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          setOpen(true);
        }}
        role="combobox"
        {...stylex.props(fieldControlStyles.control, styles.trigger, style)}
        {...trigger}
      >
        <span {...stylex.props(styles.value, chosen === undefined && styles.placeholder)}>
          {chosen?.label ?? placeholder}
        </span>
        <ChevronDownIcon size={16} aria-hidden="true" {...stylex.props(styles.chevron)} />
      </DrawerTrigger>
      {name !== undefined && (
        <input disabled={trigger.disabled} name={name} type="hidden" value={value ?? ""} />
      )}
      <DrawerContent
        id={`${id}-drawer`}
        closeLabel={closeLabel}
        container={container}
        initialFocus={startRef}
      >
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          {description !== undefined && <DrawerDescription>{description}</DrawerDescription>}
        </DrawerHeader>
        <Options
          items={items}
          label={title}
          onPick={(next) => {
            pick(next);
            setOpen(false);
          }}
          startRef={startRef}
          value={value}
        />
      </DrawerContent>
    </Drawer>
  );
};

export { DrawerSelect };
