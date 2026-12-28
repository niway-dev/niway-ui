"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * Base UI Toast with a module-level manager, so `toast.success("Saved")` can
 * be called from event handlers, mutations and query caches outside React.
 * `<Toaster />` renders the portal and viewport. The call shape matches
 * sonner's (`toast.success(message, { description, action })`), which is what
 * the template's apps use today.
 */

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { popupStyles } from "@/lib/popup";
import { colors, layout, motion, radius, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  viewport: {
    bottom: layout.space4,
    display: "flex",
    flexDirection: "column",
    gap: layout.space2,
    insetInline: "auto",
    margin: 0,
    maxWidth: "calc(100vw - 32px)",
    outlineColor: colors.ring,
    outlineOffset: 2,
    outlineStyle: {
      ":focus-visible": "solid",
      default: "none",
    },
    outlineWidth: 2,
    padding: 0,
    pointerEvents: "none",
    position: "fixed",
    right: layout.space4,
    width: 360,
    zIndex: 70,
  },
  root: {
    // The enter/exit shift lives in a variable so the reduced-motion media
    // query can neutralise it: data-attribute rules compile into a higher
    // StyleX priority layer than media queries.
    "--toast-enter-shift": {
      "@media (prefers-reduced-motion: reduce)": "0px",
      default: "8px",
    },
    alignItems: "center",
    borderRadius: radius.lg,
    boxSizing: "border-box",
    display: "flex",
    fontFamily: typography.fontSans,
    fontSize: 13,
    gap: 10,
    lineHeight: "18px",
    minHeight: 44,
    opacity: {
      "[data-ending-style]": 0,
      "[data-starting-style]": 0,
      default: 1,
    },
    paddingBlock: 10,
    paddingInlineEnd: 10,
    paddingInlineStart: 14,
    pointerEvents: "auto",
    position: "relative",
    transform: {
      "[data-ending-style]": "translateY(var(--toast-enter-shift))",
      "[data-starting-style]": "translateY(var(--toast-enter-shift))",
      default: "translateY(0)",
    },
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": motion.durationFast,
      default: motion.durationBase,
    },
    transitionProperty: "opacity, transform",
    transitionTimingFunction: motion.easeStandard,
    width: "100%",
  },
  rich: {
    backgroundColor: {
      '[data-type="success"]': `color-mix(in oklab, ${colors.chart2} 10%, ${colors.popover})`,
      '[data-type="error"]': `color-mix(in oklab, ${colors.destructive} 10%, ${colors.popover})`,
      '[data-type="warning"]': `color-mix(in oklab, ${colors.chart3} 12%, ${colors.popover})`,
      '[data-type="info"]': `color-mix(in oklab, ${colors.chart1} 10%, ${colors.popover})`,
      default: colors.popover,
    },
    borderColor: {
      '[data-type="success"]': `color-mix(in oklab, ${colors.chart2} 40%, ${colors.border})`,
      '[data-type="error"]': `color-mix(in oklab, ${colors.destructive} 40%, ${colors.border})`,
      '[data-type="warning"]': `color-mix(in oklab, ${colors.chart3} 45%, ${colors.border})`,
      '[data-type="info"]': `color-mix(in oklab, ${colors.chart1} 40%, ${colors.border})`,
      default: colors.border,
    },
  },
  icon: {
    alignItems: "center",
    display: "flex",
    flexShrink: 0,
    justifyContent: "center",
  },
  iconSuccess: { color: colors.chart2 },
  iconError: { color: colors.destructive },
  iconWarning: { color: colors.chart3 },
  iconInfo: { color: colors.chart1 },
  content: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
  },
  title: {
    fontSize: 13,
    fontWeight: 500,
    lineHeight: "18px",
    margin: 0,
  },
  description: {
    color: colors.mutedForeground,
    fontSize: 12,
    lineHeight: "16px",
    margin: 0,
  },
  action: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    borderStyle: "none",
    borderWidth: 0,
    color: colors.primaryForeground,
    cursor: "pointer",
    flexShrink: 0,
    fontFamily: typography.fontSans,
    fontSize: 12,
    fontWeight: 500,
    height: 28,
    paddingBlock: 0,
    paddingInline: layout.space3,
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

const toastManager = ToastPrimitive.createToastManager();

export type ToastTone = "success" | "error" | "warning" | "info";

export type ToastAction = {
  /** The button label. */
  label: React.ReactNode;
  onClick: () => void;
  /** Optional accessible label when `label` is an icon. */
  altText?: string;
};

export type ToastOptions = {
  id?: string;
  description?: React.ReactNode;
  action?: ToastAction;
  /** Auto-dismiss delay in ms; 0 keeps the toast until dismissed. */
  duration?: number;
  /** Base UI's name for `duration`. */
  timeout?: number;
  /** `high` announces urgently with role="alertdialog". */
  priority?: "low" | "high";
  onClose?: () => void;
  onRemove?: () => void;
};

function addToast(type: string, title: React.ReactNode, options: ToastOptions = {}): string {
  const { action, duration, timeout, ...rest } = options;
  return toastManager.add({
    ...rest,
    actionProps: action
      ? {
          "aria-label": action.altText,
          children: action.label,
          onClick: action.onClick,
        }
      : undefined,
    timeout: timeout ?? duration,
    title,
    type,
  });
}

type ToastPromiseOptions<T> = {
  loading: string | React.ReactNode;
  success: string | React.ReactNode | ((value: T) => string | React.ReactNode);
  error: string | React.ReactNode | ((error: unknown) => string | React.ReactNode);
};

type ToastFn = {
  (title: React.ReactNode, options?: ToastOptions): string;
  success: (title: React.ReactNode, options?: ToastOptions) => string;
  error: (title: React.ReactNode, options?: ToastOptions) => string;
  warning: (title: React.ReactNode, options?: ToastOptions) => string;
  info: (title: React.ReactNode, options?: ToastOptions) => string;
  message: (title: React.ReactNode, options?: ToastOptions) => string;
  dismiss: (toastId?: string) => void;
  promise: <T>(promise: Promise<T>, options: ToastPromiseOptions<T>) => Promise<T>;
};

/**
 * Show a toast from anywhere: event handlers, mutations, query caches.
 * `toast.success("Saved")`, `toast.error("Failed", { description, action })`.
 */
const toast: ToastFn = Object.assign(
  (title: React.ReactNode, options?: ToastOptions) => addToast("message", title, options),
  {
    success: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("success", title, options),
    error: (title: React.ReactNode, options?: ToastOptions) => addToast("error", title, options),
    warning: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("warning", title, options),
    info: (title: React.ReactNode, options?: ToastOptions) => addToast("info", title, options),
    message: (title: React.ReactNode, options?: ToastOptions) =>
      addToast("message", title, options),
    dismiss: (toastId?: string) => toastManager.close(toastId),
    promise: <T,>(promise: Promise<T>, options: ToastPromiseOptions<T>) =>
      toastManager.promise(promise, {
        error: (reason: unknown) => ({
          title: typeof options.error === "function" ? options.error(reason) : options.error,
          type: "error",
        }),
        loading: { title: options.loading, type: "info" },
        success: (value: T) => ({
          title: typeof options.success === "function" ? options.success(value) : options.success,
          type: "success",
        }),
      }),
  },
);

const TONE_ICON: Record<ToastTone, React.ReactNode> = {
  success: <CircleCheckIcon aria-hidden="true" size={16} />,
  error: <CircleAlertIcon aria-hidden="true" size={16} />,
  warning: <TriangleAlertIcon aria-hidden="true" size={16} />,
  info: <InfoIcon aria-hidden="true" size={16} />,
};

const toneStyles: Record<ToastTone, StyleXStyles> = {
  success: styles.iconSuccess,
  error: styles.iconError,
  warning: styles.iconWarning,
  info: styles.iconInfo,
};

const isTone = (type: string | undefined): type is ToastTone =>
  type === "success" || type === "error" || type === "warning" || type === "info";

export type ToasterProps = {
  /** Tints each toast background and border with its tone colour (sonner's API). */
  richColors?: boolean;
  /** Where the portal mounts; pass an element to keep a scoped theme's tokens. */
  container?: ToastPrimitive.Portal.Props["container"];
  /** Default auto-dismiss delay in ms. */
  timeout?: number;
  /** Maximum visible toasts; older ones collapse. */
  limit?: number;
  /** Accessible name of the notification region. */
  label?: string;
  /** Accessible name of the close button on every toast. */
  closeLabel?: string;
};

const Toaster = ({
  richColors = false,
  container,
  timeout,
  limit,
  label = "Notifications",
  closeLabel = "Close",
}: ToasterProps) => (
  <ToastPrimitive.Provider limit={limit} timeout={timeout} toastManager={toastManager}>
    <ToastPrimitive.Portal container={container}>
      <ToastPrimitive.Viewport
        aria-label={label}
        data-slot="toaster"
        {...stylex.props(styles.viewport)}
      >
        <ToastList closeLabel={closeLabel} richColors={richColors} />
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  </ToastPrimitive.Provider>
);

function ToastList({ closeLabel, richColors }: { closeLabel: string; richColors: boolean }) {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((toastItem) => {
    const tone = isTone(toastItem.type) ? toastItem.type : null;
    return (
      <ToastPrimitive.Root
        data-slot="toast"
        key={toastItem.id}
        toast={toastItem}
        {...stylex.props(popupStyles.surface, styles.root, richColors && styles.rich)}
      >
        {tone !== null ? (
          <span data-slot="toast-icon" {...stylex.props(styles.icon, toneStyles[tone])}>
            {TONE_ICON[tone]}
          </span>
        ) : null}
        <ToastPrimitive.Content {...stylex.props(styles.content)}>
          <ToastPrimitive.Title data-slot="toast-title" {...stylex.props(styles.title)} />
          {toastItem.description ? (
            <ToastPrimitive.Description
              data-slot="toast-description"
              {...stylex.props(styles.description)}
            />
          ) : null}
        </ToastPrimitive.Content>
        {toastItem.actionProps ? (
          <ToastPrimitive.Action data-slot="toast-action" {...stylex.props(styles.action)} />
        ) : null}
        <ToastPrimitive.Close
          data-slot="toast-close"
          render={
            <Button size="icon-sm" variant="ghost">
              <XIcon aria-hidden="true" size={16} />
              <span {...stylex.props(styles.srOnly)}>{closeLabel}</span>
            </Button>
          }
        />
      </ToastPrimitive.Root>
    );
  });
}

export { Toaster, toast };
export type { ToasterProps as ToasterComponentProps };
