import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.m-lunasverige.se',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap()],
});
