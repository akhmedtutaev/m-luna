import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'url';
import { buildEnglish } from './scripts/i18n-build.mjs';

// Efter bygget skapas den engelska sajten under /en (se scripts/i18n-build.mjs)
const english = {
  name: 'm-luna-english',
  hooks: {
    'astro:build:done': ({ dir }) => buildEnglish(fileURLToPath(dir).replace(/\/$/, '')),
  },
};

export default defineConfig({
  site: 'https://www.m-lunasverige.se',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap(), english],
});
