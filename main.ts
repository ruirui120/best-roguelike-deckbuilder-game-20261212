import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const competitionLimits: DossierCaps = {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024,
};

function packageMenagerie(destination: string) {
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    const source = resolve(import.meta.dirname, folder);
    cpSync(source, resolve(destination, folder), { recursive: true });
  }
  // Keep the cover and the three following scenes in capture order.
  const scenes: { name: string }[] = JSON.parse(readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
  const images = readdirSync(resolve(destination, 'screenshots')).sort();
  if (images.length !== 4 || images.join() !== scenes.map(scene => scene.name).join()) {
    throw new Error('Expected the four screenshots listed in shots.json, with combat first.');
  }

  const dossier = buildDossier(destination, competitionLimits);
  if (dossier.byteLength > 1_572_864) throw new Error('The entry exceeds the 1.5 MiB dossier limit.');
  writeFileSync(resolve(destination, 'dossier.json'), dossier);
  console.log(`Kilnheart Menagerie packaged with ${images.length} scenes in ${dossier.byteLength} bytes.`);
}

packageMenagerie(resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output'));
