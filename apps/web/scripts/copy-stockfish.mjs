/**
 * Copies the Stockfish WASM build into public/engine so Vite serves it as a
 * static file for the Web Worker. Runs automatically after `npm install`.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const FILES = ['stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm'];

const packageDir = dirname(require.resolve('stockfish/package.json'));
const targetDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'engine');
mkdirSync(targetDir, { recursive: true });

for (const file of FILES) {
  const source = join(packageDir, 'bin', file);
  if (!existsSync(source)) throw new Error(`Stockfish file not found: ${source}`);
  copyFileSync(source, join(targetDir, file));
}
console.log(`Stockfish copied to ${targetDir}`);
