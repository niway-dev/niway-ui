import type { BaseTokens } from "./types";

/** Theme-invariant tokens: radii, spacing, type stacks and motion. */
export const base: BaseTokens = {
  radiusSm: "4px",
  radiusMd: "6px",
  radiusLg: "8px",
  radiusXl: "12px",
  borderWidth: "1px",
  space1: "4px",
  space2: "8px",
  space3: "12px",
  space4: "16px",
  space5: "20px",
  space6: "24px",
  space7: "28px",
  space8: "32px",
  fontSans: '"Inter", ui-sans-serif, system-ui, sans-serif',
  fontMono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  durationFast: "120ms",
  durationBase: "160ms",
  durationSlow: "240ms",
  easeStandard: "cubic-bezier(0.4, 0, 0.2, 1)",
  easeEmphasized: "cubic-bezier(0.2, 0, 0, 1)",
};
