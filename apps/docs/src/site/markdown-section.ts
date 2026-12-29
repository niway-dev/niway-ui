/*
 * Cuts one section out of a Markdown file: from a heading to the next heading of
 * the same or a higher level. Headings are renumbered to start at h2 under the
 * page title, and relative links point at the file on GitHub.
 */
import { posix } from "node:path";

export interface SectionSource {
  file: string;
  heading: string;
  /** Sub-sections to leave out. */
  exclude?: string[];
  /** Keep the section's own heading (as an h2) instead of dropping it. */
  keepHeading?: boolean;
}

interface Line {
  text: string;
  /** Heading level, or 0 for any other line, including `#` inside a code fence. */
  level: number;
}

function parse(markdown: string): Line[] {
  let fence: string | null = null;
  return markdown.split("\n").map((text) => {
    const marker = /^\s*(`{3,}|~{3,})/.exec(text)?.[1];
    if (marker !== undefined) {
      if (fence === null) fence = marker;
      else if (marker.startsWith(fence)) fence = null;
      return { text, level: 0 };
    }
    const level = fence === null ? (/^(#{1,6}) /.exec(text)?.[1]?.length ?? 0) : 0;
    return { text, level };
  });
}

const title = (line: Line) => line.text.slice(line.level + 1).trim();

/** The lines of the section starting at `start`, its heading included. */
function extent(lines: Line[], start: number): number {
  const { level } = lines[start] as Line;
  const next = lines.findIndex((line, i) => i > start && line.level > 0 && line.level <= level);
  return next === -1 ? lines.length : next;
}

export function section(markdown: string, source: SectionSource, repositoryUrl: string): string {
  const lines = parse(markdown);
  const start = lines.findIndex((line) => line.level > 0 && title(line) === source.heading);
  if (start === -1) throw new Error(`${source.file} has no heading "${source.heading}"`);
  let body = lines.slice(start, extent(lines, start));

  for (const heading of source.exclude ?? []) {
    const from = body.findIndex((line) => line.level > 0 && title(line) === heading);
    if (from === -1) throw new Error(`${source.file} has no sub-heading "${heading}"`);
    body = [...body.slice(0, from), ...body.slice(extent(body, from))];
  }

  // Levels are shifted so the shallowest heading left becomes h2.
  if (!source.keepHeading) body = body.slice(1);
  const levels = body.filter((line) => line.level > 0).map((line) => line.level);
  const shift = levels.length > 0 ? Math.min(...levels) - 2 : 0;

  const base = posix.dirname(source.file);
  let inFence = false;
  return body
    .map((line) => {
      if (/^\s*(`{3,}|~{3,})/.test(line.text)) inFence = !inFence;
      if (line.level > 0) return `${"#".repeat(line.level - shift)} ${title(line)}`;
      if (inFence) return line.text;
      return line.text.replace(/\]\((?![a-z]+:|#)([^)\s]+)\)/g, (_match, target: string) => {
        const path = posix.normalize(posix.join(base, target));
        return `](${repositoryUrl}/blob/main/${path})`;
      });
    })
    .join("\n")
    .trim();
}
