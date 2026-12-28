import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import { Playground } from "./app";
import { openStateFromPath, type OpenState } from "./open-state";
import "./lib/tokens.css";
import "./styles.css";

const root = document.getElementById("root");
if (root === null) throw new Error("Missing #root");

const open: Partial<OpenState> | undefined = window.location.pathname.startsWith("/ssr-")
  ? openStateFromPath(window.location.pathname)
  : undefined;
const app = (
  <StrictMode>
    <Playground open={open} />
  </StrictMode>
);

// Pre-rendered SSR pages carry server markup: hydrate it. The regular index is empty: mount.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
