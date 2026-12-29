// Version header carried by every registry file. A git sha cannot be committed
// inside the files it versions (a commit cannot contain its own sha, and CI
// checks that `public/r` matches a fresh build), so the version is a content
// hash: the first 12 hex characters of SHA-256 over the unstamped content.
// See docs/adr/0003-distribution-and-update.md.
import { createHash } from "node:crypto";

// `/* niway-ui <item> @ <12 hex> */` on a line of its own.
export const VERSION_HEADER_PATTERN = /\/\* niway-ui ([a-z0-9-]+) @ ([0-9a-f]{12}) \*\/\n/;

export const VERSION_HASH_LENGTH = 12;

/** The 12-character content version of an unstamped file. */
export function contentVersion(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex").slice(0, VERSION_HASH_LENGTH);
}

/** Remove our header if the content already carries one. */
export function stripVersionHeader(content: string): string {
  return content.replace(VERSION_HEADER_PATTERN, "");
}

/** The header line for an item and its unstamped content. */
export function versionHeader(item: string, content: string): string {
  return `/* niway-ui ${item} @ ${contentVersion(content)} */\n`;
}

/**
 * Where the header goes in a TypeScript file: after the last leading import
 * statement. `shadcn add` runs every transformed TS/TSX file through its
 * transform pipeline, which strips leading comment trivia before the first
 * token; a header at line 1 would never reach the consumer. After the imports
 * it survives the CLI and is the first comment in the installed module body.
 */
function tsHeaderOffset(content: string): number {
  const lines = content.split("\n");
  let lastImportLineEnd = -1;
  let index = 0;
  let inBlockComment = false;

  while (index < lines.length) {
    const trimmed = (lines[index] ?? "").trim();
    if (inBlockComment) {
      if (trimmed.includes("*/")) inBlockComment = false;
      index += 1;
      continue;
    }
    if (trimmed.startsWith("/*")) {
      if (!trimmed.includes("*/")) inBlockComment = true;
      index += 1;
      continue;
    }
    if (
      trimmed === "" ||
      trimmed.startsWith("//") ||
      trimmed === '"use client";' ||
      trimmed === "'use client';"
    ) {
      index += 1;
      continue;
    }
    if (trimmed.startsWith("import ")) {
      let end = index;
      while (end < lines.length && !lines[end]?.trim().endsWith(";")) end += 1;
      lastImportLineEnd = end + 1;
      index = end + 1;
      continue;
    }
    break;
  }

  if (lastImportLineEnd !== -1) {
    return lines.slice(0, lastImportLineEnd).join("\n").length + 1;
  }
  const directive = /^(?:"use client"|'use client');\n/.exec(content);
  return directive ? directive[0].length : 0;
}

/**
 * Idempotent: stamps the header computed from the unstamped content. CSS
 * registry files are installed raw, so their header stays at line 1; TS/TSX
 * files carry it after their imports so the shadcn CLI transform keeps it.
 */
export function stampContent(item: string, content: string, filePath: string): string {
  const unstamped = stripVersionHeader(content);
  const header = versionHeader(item, unstamped);
  if (filePath.endsWith(".css")) return `${header}${unstamped}`;
  const offset = tsHeaderOffset(unstamped);
  return `${unstamped.slice(0, offset)}${header}${unstamped.slice(offset)}`;
}
