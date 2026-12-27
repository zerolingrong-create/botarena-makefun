// BotArena entry program (Node 22, no build step, no network).
//
// Copies the static game and its screenshots into the output directory and
// writes dossier.json with make.fun's game library, exactly as the gate
// rebuilds it. The output directory is /output by default and can be
// overridden with MAKEFUN_OUTPUT_DIR for local runs.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { SCREENSHOTS } from './screenshots-data.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the gate builds the dossier with: the text cap shapes the bytes,
// the rest only refuse, so passing them all makes this program fail exactly
// where the scorer would.
const DOSSIER_CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

function copyTree(name: string): number {
  const src = join(here, name);
  if (!existsSync(src)) {
    throw new Error(`missing ${name}/ next to main.ts`);
  }
  const dest = join(outDir, name);
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
  return readdirSync(dest, { recursive: true }).length;
}

function writeScreenshots(): number {
  // The repository push is text-only, so screenshots/ may be absent in the
  // graded copy; decode the embedded JPEGs instead of copying the folder.
  const dest = join(outDir, 'screenshots');
  mkdirSync(dest, { recursive: true });
  const src = join(here, 'screenshots');
  if (existsSync(src) && readdirSync(src).some((n) => /\.jpe?g$/i.test(n))) {
    cpSync(src, dest, { recursive: true });
  } else {
    for (const [name, b64] of Object.entries(SCREENSHOTS)) {
      writeFileSync(join(dest, name), Buffer.from(b64, 'base64'));
    }
  }
  return readdirSync(dest).length;
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  const gameEntries = copyTree('game');
  const shotEntries = writeScreenshots();
  // Sanity-check the hand-in before building the dossier: the gate requires
  // game/index.html and 3 to 4 screenshots, so fail loudly here instead.
  if (!existsSync(join(outDir, 'game', 'index.html'))) {
    throw new Error('game/index.html was not copied to the output');
  }
  const shots = readdirSync(join(outDir, 'screenshots')).filter((name) =>
    /\.(png|jpe?g)$/i.test(name),
  );
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`expected 3 to 4 screenshots, found ${shots.length}`);
  }
  console.log(`BotArena: cover screenshot is ${shots.sort()[0]}`);
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(
    `BotArena: wrote game/ (${gameEntries} entries), ` +
      `screenshots/ (${shotEntries} entries) and dossier.json ` +
      `(${dossier.length} bytes) to ${outDir}`,
  );
}

main();
