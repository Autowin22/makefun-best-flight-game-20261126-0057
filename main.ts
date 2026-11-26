import { buildDossier } from './vendor/makefun-game.ts';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cpSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });

const gameSrc = join(__dirname, 'game');
const screenshotsSrc = join(__dirname, 'screenshots');
const gameDest = join(outputDir, 'game');
const screenshotsDest = join(outputDir, 'screenshots');

if (existsSync(gameDest)) rmSync(gameDest, { recursive: true, force: true });
if (existsSync(screenshotsDest)) rmSync(screenshotsDest, { recursive: true, force: true });

cpSync(gameSrc, gameDest, { recursive: true });
cpSync(screenshotsSrc, screenshotsDest, { recursive: true });

const dossierBytes = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
