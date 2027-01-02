import { defineConfig, triggers } from 'cf/config';

// Static files only. /api/* and /health* have their own routes without a Worker,
// so those requests go to the Go server through Cloudflare Tunnel.
export default defineConfig({
  worker: {
    name: 'portfolio-accustandard',
    compatibilityDate: '2026-12-31',
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
    workersDev: false,
    previewUrls: false,
    triggers: [
      triggers.fetch({
        pattern: 'accustandard.delegateops.business/*',
        zone: 'delegateops.business',
      }),
    ],
  },
});
