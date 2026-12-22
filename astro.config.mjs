// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://karacaismail.github.io',
  base: '/frappesetup',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
