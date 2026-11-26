// NestEgg entry point for make.fun.
//
// This program is the handoff for the NestEgg household budget site. The site
// itself is plain static files in app/ (HTML, CSS and ES modules, no build
// step, nothing fetched from the network), and the screenshots in
// screenshots/ are real renders of it in a browser. All this file does is
// gather those two folders and ask the vendored make.fun library to write
// the dossier the judge reads.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set, e.g.:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the destination instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Everything is resolved relative to this file, so the entry works from any
// checkout directory.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// The whole site, as-is: index.html plus its styles, modules and data.
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

// The screenshots, if present. They are checked separately by the gate
// (3-4 images, each at most 256 KiB), so a missing folder is a real problem
// and should not be papered over here.
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier must be byte for byte what the vendored library writes from
// the same app/ and screenshots/, with the scorer's own caps applied.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
