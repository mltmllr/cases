import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { target } from './src/config/deploy';

/** Domain and base path come from src/config/deploy.ts. */
export default defineConfig({
  site: target.site,
  base: target.base,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/$/.test(new URL(page).pathname),
    }),
  ],
});
