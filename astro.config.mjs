// @ts-check
import { defineConfig } from 'astro/config';
import {URL} from "./src/constants.ts";
import sitemap from '@astrojs/sitemap';
import purgecss from 'astro-purgecss';

// https://astro.build/config
export default defineConfig({
  outDir: process.argv.includes('dev') ? './dist' : '/var/www/ou-faire-le-plein.fr',
  site: URL,
  compressHTML: true,
  integrations: [sitemap(), purgecss()]
});