import { defineConfig } from 'astro/config';

export default defineConfig({
  // Railway serves at the domain root (BASE_PATH=/); tests and local preview keep the old base.
  base: process.env.BASE_PATH || '/nok-gamedev-log/',
  trailingSlash: 'ignore',
});
