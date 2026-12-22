import { defineConfig } from 'cf/config';

// The site is only files, so there's no code to run on the server.
export default defineConfig({
  worker: {
    name: 'rattle-run',
    compatibilityDate: '2026-12-22',
    domains: ['rattle.run'],
    // Every page is a file. Any other address gets 404.html, which says so.
    assets: { notFoundHandling: '404-page' },
  },
});
