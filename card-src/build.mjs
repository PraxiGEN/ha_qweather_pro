import { build } from 'esbuild';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// Dev layout: CardPack holds the toolchain, sources stay in ../src-js.
// Repo layout (card-src): the folder is self-contained.
const dev = existsSync(resolve(here, '../src-js/src/index.ts'));
const entry = dev ? resolve(here, '../src-js/src/index.ts') : resolve(here, 'src/index.ts');
const outfile = dev
  ? resolve(here, '../../www/flatwhite-weather-card.js')
  : resolve(here, '../custom_components/qweather_pro/www/flatwhite-weather-card.js');

await build({
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  sourcemap: false,
  outfile,
  nodePaths: [resolve(here, 'node_modules')],
  loader: { '.css': 'text' },
  legalComments: 'none',
  banner: {
    js: '/*! Flatwhite weather card for Home Assistant — extracted from flatwhite-ha (MIT, Copyright (c) 2026 Fabio Petriccione). Standalone Lit reimplementation. */',
  },
});
console.log('built', outfile);
