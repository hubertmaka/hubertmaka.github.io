import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://hubertmaka.github.io',
  integrations: [react()],
  i18n: { defaultLocale: 'en', locales: ['en', 'pl'] },
  devToolbar: { enabled: false },
});
