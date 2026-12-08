// ponytail: l'adaptateur Astro 4 écrit toujours Node 18, que Vercel refuse ; on corrige après le build.
// À supprimer en passant à Astro 5 + @astrojs/vercel 8.
import { readFileSync, writeFileSync } from 'node:fs';
const f = '.vercel/output/functions/_render.func/.vc-config.json';
const c = JSON.parse(readFileSync(f, 'utf8'));
c.runtime = 'nodejs22.x';
writeFileSync(f, JSON.stringify(c, null, 2));
