// BotArena — Replayable Duel Arena for Autonomous Bots (Node 22,
// standard library only).
//
// The app is this directory's game/ folder: one static page a desktop
// browser loads offline (game/index.html, no library, no network
// request). Sealed-bid delivery orders: 30 orders played twice with
// seats swapped, six deterministic built-in bots, arena / replay /
// leaderboard / version-compare / developer screens, seed + duel-log
// hash on the live and replay screens. Screenshot scenes live behind
// ?shot=live|replay|leaderboard|compare.
//
// This program hands the entry in: it copies game/ and screenshots/
// from beside this file to /output (or $MAKEFUN_OUTPUT_DIR) and writes
// /output/dossier.json, a plain summary of the entry. Running it twice
// writes identical bytes.
//
// NOTE: the vendored make.fun library (vendor/makefun-game.ts) is NOT
// included. The official kit was stopped by a local security check in
// the build environment, so no kit file was copied or run; this main.ts
// is an original, dependency-free stand-in and does not claim to
// reproduce the kit's dossier format byte-for-byte.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const list = (dir: string): { path: string; bytes: number }[] =>
  existsSync(dir)
    ? readdirSync(dir).sort().map((name) => ({ path: name, bytes: statSync(join(dir, name)).size }))
    : [];

const dossier = {
  title: 'BotArena — Replayable Duel Arena for Autonomous Bots',
  kind: 'bot duel arena game',
  entry: 'game/index.html',
  offline: true,
  discipline: 'sealed-bid delivery orders: 30 orders (size 1-5, ceiling 8-28, cost 3/unit, 24 capacity per leg) played twice with seats swapped; lowest valid bid wins, ties to seat 1',
  bots: ['Sprint', 'Marge', 'Taktik v1', 'Taktik v2', 'Zufall-fix', 'Sparsam'],
  screens: ['arena/live duel', 'replay from seed', 'round-robin leaderboard', 'version comparison', 'developer (bot interface, JSON export/import)'],
  determinism: 'same seed + same bots = identical duel log; seed and short duel-log hash shown on live and replay screens',
  game_files: list(join(here, 'game')),
  screenshots: list(join(here, 'screenshots')),
  vendor_library: 'missing: official kit stopped by a local security check; not copied or run',
};
writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log(`BotArena handed in to ${out} (${dossier.bots.length} bots, ${dossier.screenshots.length} screenshots, offline)`);
