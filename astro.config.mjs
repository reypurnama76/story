import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://story.matryx.workers.dev',
  integrations: [react()],
  build: { inlineStylesheets: 'auto' }
});
