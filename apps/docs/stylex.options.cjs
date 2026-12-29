/**
 * The one set of StyleX options, shared by the Babel plugin
 * (@rolldown/plugin-babel, in astro.config.mjs) and the PostCSS plugin. A
 * disagreement between the two sides emits class names the components do not
 * reference, so change them here only.
 *
 * `dev: false` pins hashed class names in every environment. `rootDir` is this
 * app, so module resolution does not depend on the process cwd. The StyleX
 * resolver does not read tsconfig `paths`, so the `@/*` alias is mirrored here.
 */
const path = require("node:path");

const stylexOptions = {
  dev: false,
  runtimeInjection: false,
  styleResolution: "property-specificity",
  treeshakeCompensation: true,
  unstable_moduleResolution: { type: "commonJS", rootDir: __dirname },
  aliases: { "@/*": [path.join(__dirname, "src/*")] },
};

module.exports = { stylexOptions };
