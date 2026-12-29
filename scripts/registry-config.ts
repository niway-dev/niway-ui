/*
 * The one place the deployed registry host lives in code. README, ADR 0003 and
 * the registry manifest point here; the tests assert that registry.json,
 * public/r/registry.json, wrangler.jsonc and the README agree with it.
 */
export const REGISTRY_URL = "https://ui.niway.dev";
export const REGISTRY_HOST = new URL(REGISTRY_URL).host;
