import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
  site: 'https://rmwahid-porto.itsmydev.com',
  integrations: [tailwind()],
  output: 'static',
  adapter: cloudflare()
});