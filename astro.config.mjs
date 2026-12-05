import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://story-store.matryx.workers.dev',
  integrations: [react()],
  build: { inlineStylesheets: 'auto' }
});
