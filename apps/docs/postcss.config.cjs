/**
 * `@stylexjs/postcss-plugin` scans the StyleX sources listed in `include` and
 * writes their atomic CSS where a stylesheet says `@stylex;`
 * (src/styles/global.css). `include` covers both `.ts` and `.tsx`, so
 * `*.stylex.ts` helpers compile too. It does not read `.astro` files.
 *
 * `babelConfig` is the PostCSS pipeline's own Babel: `@babel/preset-typescript`
 * v8 needs `@babel/plugin-syntax-jsx` registered explicitly for `.tsx`, and
 * the StyleX plugin reads the same shared options as the Vite side.
 */
const { stylexOptions } = require("./stylex.options.cjs");

module.exports = {
  plugins: {
    "@stylexjs/postcss-plugin": {
      ...stylexOptions,
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["**/node_modules/**", "**/dist/**"],
      useCSSLayers: true,
      babelConfig: {
        babelrc: false,
        presets: [["@babel/preset-typescript"]],
        plugins: ["@babel/plugin-syntax-jsx", ["@stylexjs/babel-plugin", stylexOptions]],
      },
    },
  },
};
