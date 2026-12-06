import { spawnSync } from 'node:child_process';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.env.DATABASE_URL || 'file:./kosdek.db';
if (!url.startsWith('file:')) throw new Error('DATABASE_URL must be a SQLite file URL.');

const prismaDirectory = dirname(fileURLToPath(import.meta.url));
const filename = decodeURIComponent(url.slice(5).split('?')[0]);
if (!filename || filename === ':memory:') throw new Error('Choose a persistent SQLite database file.');
const path = resolve(prismaDirectory, filename);
mkdirSync(dirname(path), { recursive: true });
closeSync(openSync(path, 'a', 0o600));

const prismaCLI = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
const { status, error } = spawnSync(process.execPath, [prismaCLI, 'db', 'push', '--skip-generate'], {
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: url },
});
if (error) throw error;
if (status !== 0) process.exit(status ?? 1);
process.env.DATABASE_URL = url;
await import('./seed.mjs');
