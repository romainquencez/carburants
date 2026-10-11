// @ts-check
import { defineConfig } from 'astro/config';
import {URL} from "./src/constants.ts";
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  build: {
    format: 'file',
  },
  site: URL,
  trailingSlash: 'never',
  compressHTML: true,
  integrations: [sitemap()]
});