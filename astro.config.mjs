import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://portafolio-alcides.pages.dev',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  build: { inlineStylesheets: 'auto' },
});
