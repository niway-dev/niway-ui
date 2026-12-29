// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { Bar, BarChart, Cell, Pie, PieChart, XAxis } from "recharts";
import { renderToString } from "react-dom/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltipContent,
  chartAxisProps,
  chartMarkProps,
  type ChartConfig,
} from "@/components/ui/chart";

afterEach(cleanup);

// jsdom lays nothing out, and ResponsiveContainer draws no chart in a 0 x 0 box.
beforeAll(() => {
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(320);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(180);
});
afterAll(() => vi.restoreAllMocks());

const tooltip = () => document.querySelector('[data-slot="chart-tooltip"]');

const config: ChartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "#123456" },
};

const data = [
  { month: "Jan", desktop: 1860, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
];

const slices = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
];

const chart = (
  <ChartContainer config={config} data-testid="chart">
    <BarChart data={data}>
      <XAxis dataKey="month" {...chartAxisProps} />
      <ChartLegend content={<ChartLegendContent />} />
      <Bar
        dataKey="desktop"
        fill="var(--color-desktop)"
        isAnimationActive={false}
        {...chartMarkProps}
      />
      <Bar dataKey="mobile" fill="var(--color-mobile)" isAnimationActive={false} />
    </BarChart>
  </ChartContainer>
);

describe("ChartContainer", () => {
  it("puts each series colour in its style attribute, with no <style> element", () => {
    render(chart);
    const container = screen.getByTestId("chart");
    expect(container.getAttribute("data-slot")).toBe("chart");
    expect(container.style.getPropertyValue("--color-desktop")).toBe("var(--chart-1)");
    expect(container.style.getPropertyValue("--color-mobile")).toBe("#123456");
    expect(document.querySelector("style")).toBeNull();
  });

  it("server-renders the frame and the colours, and no SVG", () => {
    const html = renderToString(chart);
    expect(html).toContain('data-slot="chart"');
    expect(html).toContain("--color-desktop:var(--chart-1)");
    expect(html).not.toContain("<svg");
    expect(html).not.toContain("<style");
  });

  it("never turns a config colour or key into another declaration", () => {
    const hostile: ChartConfig = {
      safe: { color: "#123456" },
      semicolon: { color: "red; background-image: url(https://example.com/a)" },
      brace: { color: "red} body{display:none" },
      comment: { color: "red /*" },
      "key; position: fixed": { color: "red" },
      "key{}": { color: "red" },
    };
    const html = renderToString(
      <ChartContainer config={hostile}>
        <BarChart data={data} />
      </ChartContainer>,
    );
    const style = /data-slot="chart"[^>]*style="([^"]*)"/.exec(html)?.[1];
    expect(style).toBe("--color-safe:#123456");
  });

  it("finds Cells wrapped in a fragment", async () => {
    const { container } = render(
      <ChartContainer config={config}>
        <PieChart>
          <Pie data={slices} dataKey="visitors" nameKey="browser" isAnimationActive={false}>
            <>
              {slices.map((slice) => (
                <Cell key={slice.browser} fill={`var(--color-${slice.browser})`} />
              ))}
            </>
          </Pie>
        </PieChart>
      </ChartContainer>,
    );
    await waitFor(() => expect(container.querySelectorAll(".recharts-sector")).toHaveLength(2));
    const fills = [...container.querySelectorAll(".recharts-sector")].map((sector) =>
      sector.getAttribute("fill"),
    );
    expect(fills).toEqual(["var(--color-chrome)", "var(--color-safari)"]);
  });

  it("draws the chart after mount, with the theme colours on axes and marks", async () => {
    const { container } = render(chart);
    await waitFor(() => expect(container.querySelector("svg")).not.toBeNull());
    const bars = container.querySelectorAll(".recharts-bar-rectangle path");
    expect(bars).toHaveLength(4);
    expect(bars[0]?.getAttribute("fill")).toBe("var(--color-desktop)");
    expect(bars[0]?.getAttribute("stroke")).toBe("var(--border)");
    expect(bars[0]?.getAttribute("stroke-width")).toBe("var(--chart-stroke-width, 0px)");
    const tick = container.querySelector(".recharts-cartesian-axis-tick-value");
    expect(tick?.getAttribute("fill")).toBe("var(--muted-foreground)");
  });

  it("lists the series in the legend under their config labels", async () => {
    const { container } = render(chart);
    await waitFor(() =>
      expect(container.querySelector('[data-slot="chart-legend"]')?.textContent).toBe(
        "DesktopMobile",
      ),
    );
  });
});

describe("ChartLegendContent", () => {
  const pieConfig: ChartConfig = {
    visitors: { label: "Visitors" },
    chrome: { label: "Chrome", color: "var(--chart-1)" },
  };

  it("names pie slices, not their shared value field, without nameKey", async () => {
    const { container } = render(
      <ChartContainer config={pieConfig}>
        <PieChart>
          <ChartLegend content={<ChartLegendContent />} />
          <Pie data={slices} dataKey="visitors" nameKey="browser" isAnimationActive={false} />
        </PieChart>
      </ChartContainer>,
    );
    // A slice with no config entry keeps its own name.
    await waitFor(() =>
      expect(container.querySelector('[data-slot="chart-legend"]')?.textContent).toBe(
        "Chromesafari",
      ),
    );
  });

  it("labels a renamed series from its dataKey", async () => {
    const { container } = render(
      <ChartContainer config={config}>
        <BarChart data={data}>
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="desktop" name="Computers" isAnimationActive={false} />
        </BarChart>
      </ChartContainer>,
    );
    await waitFor(() =>
      expect(container.querySelector('[data-slot="chart-legend"]')?.textContent).toBe("Desktop"),
    );
  });
});

describe("ChartTooltipContent", () => {
  const payload = [
    { dataKey: "desktop", name: "desktop", value: 1860, color: "var(--chart-1)", payload: data[0] },
    { dataKey: "mobile", name: "mobile", value: 80, color: "#123456", payload: data[0] },
  ];
  const inContainer = (content: React.ReactElement) =>
    render(
      <ChartContainer config={config}>
        <div>{content}</div>
      </ChartContainer>,
    );

  it("renders nothing while inactive or empty", () => {
    inContainer(<ChartTooltipContent active={false} payload={payload} />);
    expect(tooltip()).toBeNull();
    cleanup();
    inContainer(<ChartTooltipContent active payload={[]} />);
    expect(tooltip()).toBeNull();
  });

  it("shows the category, each series label and a formatted value", () => {
    inContainer(<ChartTooltipContent active payload={payload} label="Jan" />);
    expect(tooltip()?.textContent).toBe(`JanDesktop${(1860).toLocaleString()}Mobile80`);
    expect(document.querySelectorAll('[data-slot="chart-indicator"]')).toHaveLength(2);
  });

  it("can hide the heading and the indicators, or replace a row", () => {
    inContainer(
      <ChartTooltipContent active payload={payload} label="Jan" hideLabel hideIndicator />,
    );
    expect(tooltip()?.textContent).toBe(`Desktop${(1860).toLocaleString()}Mobile80`);
    expect(document.querySelector('[data-slot="chart-indicator"]')).toBeNull();
    cleanup();
    inContainer(
      <ChartTooltipContent
        active
        payload={payload}
        hideLabel
        formatter={(value, name) => `${name}=${String(value)};`}
      />,
    );
    expect(tooltip()?.textContent).toBe("desktop=1860;mobile=80;");
  });

  it("names a slice by the data field given in nameKey", () => {
    inContainer(
      <ChartTooltipContent
        active
        hideLabel
        nameKey="browser"
        payload={[{ dataKey: "visitors", value: 3, payload: { browser: "mobile" } }]}
      />,
    );
    expect(tooltip()?.textContent).toBe("Mobile3");
  });

  it("keeps a number as the heading and hands it to labelFormatter", () => {
    inContainer(<ChartTooltipContent active payload={payload} label={2024} />);
    expect(tooltip()?.textContent).toMatch(/^2024Desktop/);
    cleanup();
    inContainer(<ChartTooltipContent active payload={payload} label={0} />);
    expect(tooltip()?.textContent).toMatch(/^0Desktop/);
    cleanup();
    const labelFormatter = vi.fn((label: React.ReactNode) => `Year ${String(label)}`);
    inContainer(
      <ChartTooltipContent active payload={payload} label={2024} labelFormatter={labelFormatter} />,
    );
    expect(labelFormatter.mock.calls[0]?.[0]).toBe(2024);
    expect(tooltip()?.textContent).toMatch(/^Year 2024Desktop/);
  });

  it("writes out a label that React cannot render, such as a Date", () => {
    const date = new Date(2024, 0, 1);
    inContainer(
      <ChartTooltipContent active payload={payload} label={date as unknown as React.ReactNode} />,
    );
    expect(tooltip()?.textContent).toContain(String(date));
  });

  it("is a live region under the accessibility layer, the same one while idle", () => {
    const view = (active: boolean) => (
      <ChartContainer config={config}>
        <div>
          <ChartTooltipContent accessibilityLayer active={active} payload={payload} label="Jan" />
        </div>
      </ChartContainer>
    );
    const { rerender } = render(view(false));
    // It has to exist before its text changes for the change to be announced.
    const region = screen.getByRole("status");
    expect(region.getAttribute("aria-live")).toBe("assertive");
    expect(region.textContent).toBe("");
    rerender(view(true));
    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toContain("JanDesktop");
  });

  it("throws outside a ChartContainer", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ChartTooltipContent />)).toThrow("useChart must be used within");
    error.mockRestore();
  });
});
