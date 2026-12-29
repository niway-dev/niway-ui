"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * neobrutalism.dev (MIT, Copyright (c) 2023 Samuel Breznjak).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * A themed frame for Recharts 3 charts: a sized container, series colours, and a
 * tooltip and legend that read one `ChartConfig`. You write the chart itself
 * with Recharts.
 *
 * Each config colour becomes a `--color-<key>` custom property on the
 * container, set in its `style` attribute; no <style> element is injected. A
 * colour that must differ between light and dark is a token such as
 * `var(--chart-1)`.
 *
 * Recharts 3 draws after mount. The server renders an empty frame of the final
 * size, so the page does not shift when the chart appears.
 *
 * StyleX cannot reach the SVG inside Recharts, so the theme colours of axes,
 * grid, cursor and marks are exported as props to spread on those parts.
 */

import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import * as React from "react";
import { Legend, ResponsiveContainer, Tooltip } from "recharts";

import { colors, layout, radius, shadows, typography } from "@/lib/tokens.stylex";
import { popupStyles } from "@/lib/popup";

/** One entry per series (or slice), keyed by its `dataKey` or name. */
export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    /** Any CSS colour; also readable as `var(--color-<key>)` inside the chart. */
    color?: string;
  }
>;

const ChartContext = React.createContext<ChartConfig | null>(null);

function useChart(): ChartConfig {
  const config = React.useContext(ChartContext);
  if (config === null) throw new Error("useChart must be used within a <ChartContainer />");
  return config;
}

const styles = stylex.create({
  container: {
    aspectRatio: "16 / 9",
    color: colors.foreground,
    display: "flex",
    fontFamily: typography.fontSans,
    fontSize: 12,
    justifyContent: "center",
    lineHeight: "16px",
    minWidth: 0,
    width: "100%",
  },
  tooltip: {
    borderRadius: radius.md,
    boxShadow: shadows.md,
    display: "grid",
    fontSize: 12,
    gap: 6,
    lineHeight: "16px",
    minWidth: 128,
    paddingBlock: 6,
    paddingInline: 10,
  },
  tooltipLabel: {
    fontWeight: typography.weightTitle,
  },
  tooltipRow: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space2,
  },
  tooltipName: {
    color: colors.mutedForeground,
    flexGrow: 1,
  },
  tooltipValue: {
    fontFamily: typography.fontMono,
    fontVariantNumeric: "tabular-nums",
    fontWeight: 500,
    marginInlineStart: layout.space2,
  },
  swatch: {
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderStyle: "solid",
    borderWidth: layout.chartStrokeWidth,
    boxSizing: "border-box",
    flexShrink: 0,
    height: 10,
    width: 10,
  },
  swatchColor: (color: string) => ({ backgroundColor: color }),
  legend: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space4,
    justifyContent: "center",
    paddingTop: layout.space2,
  },
  legendItem: {
    alignItems: "center",
    display: "flex",
    gap: 6,
  },
});

export type ChartContainerProps = Omit<
  React.ComponentProps<"div">,
  "children" | "className" | "style"
> & {
  config: ChartConfig;
  /** One Recharts chart (`BarChart`, `LineChart`, ...). It fills the container. */
  children: React.ComponentProps<typeof ResponsiveContainer>["children"];
  /**
   * The size assumed until the container has been measured, on the server
   * included.
   */
  initialDimension?: { width: number; height: number };
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

/** `{ visits: { color: "red" } }` -> `{ "--color-visits": "red" }`. */
function colorVariables(config: ChartConfig): Record<string, string> {
  return Object.fromEntries(
    Object.entries(config).flatMap(([key, { color }]) =>
      color === undefined ? [] : [[`--color-${key}`, color]],
    ),
  );
}

const ChartContainer = ({
  config,
  children,
  initialDimension = { width: 320, height: 180 },
  style,
  ...props
}: ChartContainerProps) => {
  const styleProps = stylex.props(styles.container, style);
  return (
    <ChartContext.Provider value={config}>
      <div
        data-slot="chart"
        className={styleProps.className}
        style={{ ...styleProps.style, ...colorVariables(config) }}
        {...props}
      >
        <ResponsiveContainer initialDimension={initialDimension}>{children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
};

/** Spread on `XAxis` and `YAxis`. */
const chartAxisProps = {
  axisLine: false,
  tick: { fill: colors.mutedForeground },
  tickLine: false,
  tickMargin: 8,
} as const;

/** Spread on `CartesianGrid` or `PolarGrid`. */
const chartGridProps = {
  stroke: colors.border,
} as const;

/** Pass as the tooltip's `cursor`, the highlight behind the hovered category. */
const chartCursorProps = {
  fill: colors.muted,
  stroke: colors.border,
} as const;

/**
 * Spread on `Bar`, `Area` outlines or `Pie`: the outline a theme draws around
 * marks. Its width is the `--chart-stroke-width` token, none by default.
 */
const chartMarkProps = {
  stroke: colors.border,
  strokeWidth: layout.chartStrokeWidth,
} as const;

const ChartTooltip = Tooltip;

/** What a Recharts tooltip or legend entry carries, as far as these parts read it. */
export type ChartPayloadItem = {
  name?: string | number;
  dataKey?: unknown;
  value?: unknown;
  color?: string;
  type?: string;
  payload?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * The config entry of a payload entry. `key` names a field of the entry (or of
 * its data row) that holds the config key, or is the config key itself.
 */
function configFor(config: ChartConfig, item: ChartPayloadItem, key: string) {
  const fields = item as Record<string, unknown>;
  const row = isRecord(item.payload) ? item.payload : undefined;
  const named = fields[key] ?? row?.[key];
  const configKey = typeof named === "string" && named in config ? named : key;
  return config[configKey];
}

const asKey = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : undefined;

const formatValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(formatValue).join(" – ");
  return typeof value === "number" ? value.toLocaleString() : String(value);
};

export type ChartTooltipContentProps = {
  /** Set by Recharts. */
  active?: boolean;
  payload?: ReadonlyArray<ChartPayloadItem>;
  label?: React.ReactNode;
  hideLabel?: boolean;
  hideIndicator?: boolean;
  /** The data field, or config key, that names each entry. */
  nameKey?: string;
  /** The data field, or config key, that names the heading. */
  labelKey?: string;
  labelFormatter?: (
    label: React.ReactNode,
    payload: ReadonlyArray<ChartPayloadItem>,
  ) => React.ReactNode;
  /** Replaces the whole row of an entry. */
  formatter?: (value: unknown, name: string, item: ChartPayloadItem) => React.ReactNode;
  style?: StyleXStyles;
};

const ChartTooltipContent = ({
  active,
  payload,
  label,
  hideLabel = false,
  hideIndicator = false,
  nameKey,
  labelKey,
  labelFormatter,
  formatter,
  style,
}: ChartTooltipContentProps) => {
  const config = useChart();
  const items = payload?.filter((item) => item.type !== "none") ?? [];
  const [first] = items;
  if (!active || first === undefined) return null;

  let heading: React.ReactNode = null;
  if (!hideLabel) {
    const value =
      labelKey === undefined && typeof label === "string"
        ? (config[label]?.label ?? label)
        : configFor(config, first, labelKey ?? asKey(first.dataKey) ?? asKey(first.name) ?? "value")
            ?.label;
    heading = labelFormatter ? labelFormatter(value, items) : value;
  }

  return (
    <div data-slot="chart-tooltip" {...stylex.props(popupStyles.surface, styles.tooltip, style)}>
      {heading ? <div {...stylex.props(styles.tooltipLabel)}>{heading}</div> : null}
      {items.map((item) => {
        const name = asKey(item.name) ?? asKey(item.dataKey) ?? "value";
        const entry = configFor(config, item, nameKey ?? name);
        const row = isRecord(item.payload) ? item.payload : undefined;
        const color = (row?.["fill"] as string | undefined) ?? item.color;
        const Icon = entry?.icon;
        return (
          <div key={`${asKey(item.dataKey) ?? ""}-${name}`} {...stylex.props(styles.tooltipRow)}>
            {formatter ? (
              formatter(item.value, name, item)
            ) : (
              <>
                {Icon ? (
                  <Icon />
                ) : (
                  !hideIndicator &&
                  color !== undefined && (
                    <span
                      aria-hidden="true"
                      data-slot="chart-indicator"
                      {...stylex.props(styles.swatch, styles.swatchColor(color))}
                    />
                  )
                )}
                <span {...stylex.props(styles.tooltipName)}>{entry?.label ?? item.name}</span>
                {item.value !== undefined && item.value !== null && (
                  <span {...stylex.props(styles.tooltipValue)}>{formatValue(item.value)}</span>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

const ChartLegend = Legend;

export type ChartLegendContentProps = {
  /** Set by Recharts. */
  payload?: ReadonlyArray<ChartPayloadItem>;
  hideIcon?: boolean;
  /** The data field, or config key, that names each entry. */
  nameKey?: string;
  style?: StyleXStyles;
};

const ChartLegendContent = ({
  payload,
  hideIcon = false,
  nameKey,
  style,
}: ChartLegendContentProps) => {
  const config = useChart();
  const items = payload?.filter((item) => item.type !== "none") ?? [];
  if (items.length === 0) return null;

  return (
    <div data-slot="chart-legend" {...stylex.props(styles.legend, style)}>
      {items.map((item) => {
        const key = nameKey ?? asKey(item.dataKey) ?? "value";
        const entry = configFor(config, item, key);
        const Icon = hideIcon ? undefined : entry?.icon;
        const name = asKey(item.value) ?? key;
        return (
          <div key={`${key}-${name}`} {...stylex.props(styles.legendItem)}>
            {Icon ? (
              <Icon />
            ) : (
              item.color !== undefined && (
                <span
                  aria-hidden="true"
                  data-slot="chart-indicator"
                  {...stylex.props(styles.swatch, styles.swatchColor(item.color))}
                />
              )
            )}
            {entry?.label ?? name}
          </div>
        );
      })}
    </div>
  );
};

export {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  chartAxisProps,
  chartCursorProps,
  chartGridProps,
  chartMarkProps,
};
