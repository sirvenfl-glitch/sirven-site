import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel/static';

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false }, // elle couvre le bas de l'écran et gêne les tests
  adapter: vercel(),
});
