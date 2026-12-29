// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner, type SpinnerProps } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

afterEach(cleanup);

// @ts-expect-error SpinnerProps omits className; overrides use style with a StyleX style
const spinnerWithClassName: SpinnerProps = { className: "x" };
void spinnerWithClassName;

describe("Badge", () => {
  it("renders each variant with data-variant and supports render targets", () => {
    render(
      <>
        <Badge>Default</Badge>
        <Badge variant="destructive">Alert</Badge>
        <Badge render={<a href="#link">Linked</a>} variant="outline" />
      </>,
    );
    expect(screen.getByText("Default").getAttribute("data-slot")).toBe("badge");
    expect(screen.getByText("Default").getAttribute("data-variant")).toBe("default");
    expect(screen.getByText("Alert").getAttribute("data-variant")).toBe("destructive");
    const link = screen.getByRole("link", { name: "Linked" });
    expect(link.getAttribute("data-slot")).toBe("badge");
    expect(link.getAttribute("data-variant")).toBe("outline");
  });
});

describe("Card", () => {
  it("renders all slots with their data-slot names", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Details</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    for (const slot of [
      "card",
      "card-header",
      "card-title",
      "card-description",
      "card-action",
      "card-content",
      "card-footer",
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
    }
  });
});

describe("Spinner and Skeleton", () => {
  it("Spinner announces a status by default and can be decorative", () => {
    render(
      <>
        <Spinner />
        <Spinner label="" />
      </>,
    );
    const status = screen.getByRole("status", { name: "Loading" });
    expect(status.getAttribute("data-slot")).toBe("spinner");
    expect(status.getAttribute("width")).toBe("16");
    const decorative = document.querySelectorAll('[data-slot="spinner"]')[1];
    expect(decorative?.getAttribute("aria-hidden")).toBe("true");
    expect(decorative?.hasAttribute("role")).toBe(false);
  });

  it("Skeleton is hidden from assistive technology", () => {
    render(<Skeleton />);
    const skeleton = document.querySelector('[data-slot="skeleton"]');
    expect(skeleton?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("Table, Separator and Empty", () => {
  it("Table exposes semantic roles and slots", () => {
    render(
      <Table>
        <TableCaption>Members</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole("table", { name: "Members" });
    expect(table.getAttribute("data-slot")).toBe("table");
    expect(screen.getByRole("columnheader", { name: "Name" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Ada" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "Ada" }).getAttribute("data-state")).toBe("selected");
    expect(document.querySelector('[data-slot="table-container"]')).not.toBeNull();
  });

  it("Separator defaults to horizontal and switches to vertical", () => {
    render(
      <>
        <Separator />
        <Separator orientation="vertical" />
      </>,
    );
    const separators = screen.getAllByRole("separator");
    expect(separators).toHaveLength(2);
    expect(separators[0]?.getAttribute("aria-orientation")).toBe("horizontal");
    expect(separators[1]?.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("Empty renders its slots", () => {
    render(
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Nothing here</EmptyTitle>
          <EmptyDescription>Add an item.</EmptyDescription>
        </EmptyHeader>
      </Empty>,
    );
    expect(document.querySelector('[data-slot="empty"]')).not.toBeNull();
    expect(screen.getByText("Nothing here").getAttribute("data-slot")).toBe("empty-title");
    expect(screen.getByText("Add an item.").getAttribute("data-slot")).toBe("empty-description");
  });
});
