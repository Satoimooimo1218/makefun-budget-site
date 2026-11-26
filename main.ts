// KAKEIBO — hand-in program for make.fun's "Make the best household
// budget site" bounty (Node 22, standard library only).
//
// The site itself is the static app in app/ (open app/index.html in a
// browser; no build step, no network). This program copies app/ and
// screenshots/ into the output directory and writes dossier.json with the
// vendored make.fun library, exactly as the bounty's gate rebuilds it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
// Screenshots travel in the repo as base64 text (<name>.b64) because the
// upload route is text-only; decode them back into real PNG files here.
const shotsDir = join(here, 'screenshots');
if (existsSync(shotsDir)) {
  for (const name of readdirSync(shotsDir)) {
    if (/\.(png|jpe?g)$/.test(name)) {
      cpSync(join(shotsDir, name), join(out, 'screenshots', name));
    } else if (name.endsWith('.b64')) {
      const target = join(out, 'screenshots', name.slice(0, -4));
      if (!existsSync(target)) {
        writeFileSync(target, Buffer.from(readFileSync(join(shotsDir, name), 'utf8').trim(), 'base64'));
      }
    }
  }
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
