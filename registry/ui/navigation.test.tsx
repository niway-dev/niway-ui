// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPage,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Step, Steps } from "@/components/ui/steps";

afterEach(cleanup);

/** Stands in for a router's link component. */
const RouterLink = ({ children, ...props }: ComponentProps<"a">) => (
  <a data-router="" {...props}>
    {children}
  </a>
);

describe("Breadcrumb", () => {
  it("links the parents and marks the current page, without its separators", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/projects">Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Billing</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    const nav = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
    expect(nav.getByRole("link", { name: "Projects" }).getAttribute("href")).toBe("/projects");
    expect(nav.getByText("Billing").getAttribute("aria-current")).toBe("page");
    expect(nav.getAllByRole("listitem")).toHaveLength(2);
  });

  it("renders a router link", () => {
    render(
      <BreadcrumbLink render={<RouterLink />} href="/a">
        A
      </BreadcrumbLink>,
    );
    expect(screen.getByRole("link", { name: "A" }).hasAttribute("data-router")).toBe(true);
  });
});

describe("Steps", () => {
  const states = () =>
    screen.getAllByRole("listitem").map((step) => ({
      current: step.getAttribute("aria-current"),
      done: step.textContent?.includes("Completed"),
    }));

  const steps = (value: number) => (
    <Steps aria-label="Setup" value={value}>
      <Step>Account</Step>
      <Step>Repository</Step>
      <Step>Alerts</Step>
    </Steps>
  );

  it("splits the list into done, current and upcoming", () => {
    render(steps(2));
    expect(states()).toEqual([
      { current: null, done: true },
      { current: "step", done: false },
      { current: null, done: false },
    ]);
  });

  it("has no current step once the last one is done", () => {
    render(steps(4));
    expect(states()).toEqual([1, 2, 3].map(() => ({ current: null, done: true })));
  });
});

describe("Pagination", () => {
  it("marks the current page and moves with its buttons", async () => {
    const go = vi.fn();
    render(
      <Pagination aria-label="Incidents">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious disabled onClick={() => go("previous")} />
          </PaginationItem>
          <PaginationItem>
            <PaginationPage current>1</PaginationPage>
          </PaginationItem>
          <PaginationItem>
            <PaginationPage onClick={() => go(2)}>2</PaginationPage>
          </PaginationItem>
          <PaginationEllipsis />
          <PaginationItem>
            <PaginationNext onClick={() => go("next")} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );
    const nav = within(screen.getByRole("navigation", { name: "Incidents" }));
    expect(nav.getByRole("button", { name: "1" }).getAttribute("aria-current")).toBe("page");
    expect(nav.getByRole("button", { name: "2" }).hasAttribute("aria-current")).toBe(false);
    await userEvent.click(nav.getByRole("button", { name: /previous/i }));
    await userEvent.click(nav.getByRole("button", { name: "2" }));
    await userEvent.click(nav.getByRole("button", { name: /next/i }));
    expect(go.mock.calls).toEqual([[2], ["next"]]);
  });
});

describe("Progress", () => {
  it("reports its value under its label", () => {
    render(
      <Progress value={40}>
        <ProgressLabel>Uploading</ProgressLabel>
        <ProgressValue />
      </Progress>,
    );
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar.getAttribute("aria-valuenow")).toBe("40");
    expect(bar.textContent).toContain("40%");
  });

  it("has no value while indeterminate", () => {
    render(<Progress aria-label="Connecting" value={null} />);
    const bar = screen.getByRole("progressbar", { name: "Connecting" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
  });
});
