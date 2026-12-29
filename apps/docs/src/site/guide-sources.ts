/* Which README and ADR sections make up each guide. */
import type { SectionSource } from "./markdown-section";

interface Guide {
  id: string;
  description: string;
  parts: SectionSource[];
}

export const readme = "README.md";
export const stateAdr = "docs/adr/0001-state-styling.md";

export const guideSources: Guide[] = [
  {
    id: "installation",
    description: "Set up a Vite and React project without Tailwind and add components.",
    parts: [
      {
        file: readme,
        heading: "Using the registry from a consumer",
        exclude: ["Theming", "Updating", "Component notes"],
      },
    ],
  },
  {
    id: "theming",
    description: "Tokens, brand colours, and light, dark and system mode.",
    parts: [{ file: readme, heading: "Theming" }],
  },
  {
    id: "updating",
    description: "See what changed upstream and merge it without losing your edits.",
    parts: [{ file: readme, heading: "Updating" }],
  },
  {
    id: "state-styling",
    description: "How components style Base UI state, and how to override a style.",
    parts: [
      { file: readme, heading: "Component notes", keepHeading: true },
      { file: stateAdr, heading: "Decision", keepHeading: true },
      { file: stateAdr, heading: "Consequences", keepHeading: true },
    ],
  },
];
