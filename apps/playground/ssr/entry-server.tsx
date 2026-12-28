import { StrictMode } from "react";
import { renderToString } from "react-dom/server";

import { Playground } from "../src/app";
import type { OpenState } from "../src/open-state";

/** Render the playground with a chosen set of overlays open, for the SSR/hydration test. */
export function renderPage(open: OpenState): string {
  return renderToString(
    <StrictMode>
      <Playground open={open} />
    </StrictMode>,
  );
}
