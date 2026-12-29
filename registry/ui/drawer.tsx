"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * A panel that rises from the bottom edge and is dismissed by dragging it down.
 * It is built on Base UI Drawer, because Dialog has no swipe; for a panel on
 * another edge, without the drag, use Sheet. Base UI's Drawer shares its root
 * context with Dialog, so the header, title and close parts are Dialog's.
 */

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { XIcon } from "lucide-react";
import type * as React from "react";

import { colors, layout, motion, radius } from "@/lib/tokens.stylex";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  useDialogFocus,
  type DialogDescriptionProps,
  type DialogFooterProps,
  type DialogHeaderProps,
  type DialogTitleProps,
} from "@/components/ui/dialog";
import { DialogLayer, popupStyles } from "@/lib/popup";

/** How far the panel continues below the screen, so dragging it up shows no gap. */
const bleed = "3rem";

const styles = stylex.create({
  overlay: {
    opacity: {
      "[data-ending-style]": 0,
      "[data-starting-style]": 0,
      // The scrim clears as the panel is dragged away.
      default: "calc(1 - var(--drawer-swipe-progress, 0))",
    },
    transitionDuration: {
      "[data-swiping]": "0s",
      default: motion.durationSlow,
    },
  },
  viewport: {
    alignItems: "flex-end",
    display: "flex",
    inset: 0,
    justifyContent: "center",
    position: "fixed",
  },
  popup: {
    // Held in variables so reduced motion can replace the slide with a fade:
    // attribute selectors beat media queries on the property itself.
    "--drawer-closed-offset": {
      "@media (prefers-reduced-motion: reduce)": "0px",
      default: `calc(100% - ${bleed} + 2px)`,
    },
    "--drawer-closed-opacity": {
      "@media (prefers-reduced-motion: reduce)": 0,
      default: 1,
    },
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    display: "flex",
    flexDirection: "column",
    marginBottom: `calc(-1 * ${bleed})`,
    maxHeight: `calc(85dvh + ${bleed})`,
    maxWidth: "36rem",
    opacity: {
      "[data-ending-style]": "var(--drawer-closed-opacity)",
      "[data-starting-style]": "var(--drawer-closed-opacity)",
      default: 1,
    },
    paddingBottom: `calc(env(safe-area-inset-bottom, 0px) + ${bleed})`,
    position: "relative",
    transform: {
      "[data-ending-style]": "translateY(var(--drawer-closed-offset))",
      "[data-starting-style]": "translateY(var(--drawer-closed-offset))",
      default: "translateY(var(--drawer-swipe-movement-y, 0px))",
    },
    transitionDuration: {
      // A fast flick closes it fast.
      "[data-ending-style]": `calc(var(--drawer-swipe-strength, 1) * ${motion.durationSlow})`,
      "[data-swiping]": "0s",
      default: motion.durationSlow,
    },
    transitionProperty: "opacity, transform",
    transitionTimingFunction: motion.easeStandard,
    userSelect: {
      "[data-swiping]": "none",
      default: "auto",
    },
    width: "100%",
  },
  handle: {
    backgroundColor: {
      "@media (forced-colors: active)": "CanvasText",
      default: colors.border,
    },
    borderRadius: 999,
    flexShrink: 0,
    height: 5,
    marginBlockStart: layout.space3,
    marginInline: "auto",
    width: 48,
  },
  content: {
    display: "flex",
    flexDirection: "column",
    flex: "1 1 auto",
    fontSize: 14,
    gap: layout.space4,
    lineHeight: "20px",
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    padding: layout.space4,
  },
  close: {
    position: "absolute",
    right: layout.space2,
    top: layout.space2,
    zIndex: 1,
  },
  footer: {
    backgroundColor: "transparent",
    borderTopWidth: 0,
    flexDirection: "column",
    justifyContent: "flex-start",
    marginBottom: 0,
    marginInline: 0,
    padding: 0,
  },
});

export type DrawerProps = Omit<DrawerPrimitive.Root.Props, "swipeDirection">;

const Drawer = (props: DrawerProps) => <DrawerPrimitive.Root swipeDirection="down" {...props} />;

export type DrawerTriggerProps = DrawerPrimitive.Trigger.Props;

const DrawerTrigger = (props: DrawerTriggerProps) => (
  <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
);

export type DrawerCloseProps = DrawerPrimitive.Close.Props;

const DrawerClose = (props: DrawerCloseProps) => (
  <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
);

export type DrawerContentProps = Omit<DrawerPrimitive.Popup.Props, "className" | "style"> & {
  style?: StyleXStyles;
  /** The close button in the corner: the way out for those who cannot drag. */
  showCloseButton?: boolean;
  /** The accessible name of the close button, for a screen in another language. */
  closeLabel?: string;
  /** The close icon; a lucide `X` by default. */
  closeIcon?: React.ReactNode;
  /** Where the portal mounts; pass an element to keep a scoped theme's tokens. */
  container?: DrawerPrimitive.Portal.Props["container"];
};

const DrawerContent = ({
  children,
  showCloseButton = true,
  closeLabel = "Close",
  closeIcon,
  style,
  container,
  ref,
  ...props
}: DrawerContentProps) => {
  const { popupProps, probe } = useDialogFocus(ref);
  return (
    <DrawerPrimitive.Portal container={container}>
      <DrawerPrimitive.Backdrop
        data-slot="drawer-overlay"
        {...stylex.props(popupStyles.overlay, styles.overlay)}
      />
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        {...stylex.props(popupStyles.layerDialog, styles.viewport)}
      >
        <DrawerPrimitive.Popup
          {...popupProps}
          data-slot="drawer-content"
          // StyleX types a `transform` with attribute conditions as unknown, hence the cast.
          {...stylex.props(popupStyles.surface, styles.popup as StyleXStyles, style)}
          {...props}
        >
          <DialogLayer>
            {probe}
            <div aria-hidden="true" data-slot="drawer-handle" {...stylex.props(styles.handle)} />
            <DrawerPrimitive.Content data-slot="drawer-body" {...stylex.props(styles.content)}>
              {children}
            </DrawerPrimitive.Content>
            {showCloseButton && (
              <DrawerPrimitive.Close
                data-slot="drawer-close"
                render={
                  <Button
                    aria-label={closeLabel}
                    size="icon-sm"
                    style={styles.close}
                    variant="ghost"
                  >
                    {closeIcon ?? <XIcon size={16} aria-hidden="true" />}
                  </Button>
                }
              />
            )}
          </DialogLayer>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
};

export type DrawerHeaderProps = DialogHeaderProps;

const DrawerHeader = (props: DrawerHeaderProps) => (
  <DialogHeader data-slot="drawer-header" {...props} />
);

export type DrawerFooterProps = DialogFooterProps;

const DrawerFooter = ({ style, ...props }: DrawerFooterProps) => (
  <DialogFooter data-slot="drawer-footer" style={[styles.footer, style]} {...props} />
);

export type DrawerTitleProps = DialogTitleProps;

const DrawerTitle = (props: DrawerTitleProps) => (
  <DialogTitle data-slot="drawer-title" {...props} />
);

export type DrawerDescriptionProps = DialogDescriptionProps;

const DrawerDescription = (props: DrawerDescriptionProps) => (
  <DialogDescription data-slot="drawer-description" {...props} />
);

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
};
