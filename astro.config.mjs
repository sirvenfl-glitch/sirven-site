import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel/serverless';

export default defineConfig({
  output: 'hybrid', // tout est prégénéré sauf /api/guide
  devToolbar: { enabled: false }, // elle couvre le bas de l'écran et gêne les tests
  adapter: vercel(),
});
