import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPage,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4 },
  status: { margin: 0 },
});

const last = 12;

/** The pages around the current one; the first and the last always show. */
const shown = (page: number) => {
  const start = Math.min(Math.max(page - 1, 2), last - 3);
  return [start, start + 1, start + 2];
};

export default function PaginationDemo() {
  const [page, setPage] = useState(2);
  const middle = shown(page);
  const item = (number: number) => (
    <PaginationItem key={number}>
      <PaginationPage
        aria-label={`Page ${number}`}
        current={number === page}
        onClick={() => setPage(number)}
      >
        {number}
      </PaginationPage>
    </PaginationItem>
  );

  return (
    <div {...stylex.props(styles.stack)}>
      <Pagination aria-label="Incidents">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
          </PaginationItem>
          {item(1)}
          {middle[0] !== 2 && <PaginationEllipsis />}
          {middle.map(item)}
          {middle[2] !== last - 1 && <PaginationEllipsis />}
          {item(last)}
          <PaginationItem>
            <PaginationNext disabled={page === last} onClick={() => setPage(page + 1)} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <p role="status" {...stylex.props(styles.status)}>
        Page {page} of {last}
      </p>
    </div>
  );
}
