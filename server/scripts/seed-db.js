import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, closeDatabase } from '../src/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const seedPath = path.join(__dirname, '..', 'db', 'seed.sql');

try {
  const seed = await fs.readFile(seedPath, 'utf8');
  await db.none(seed);
  console.log('Example notes have been seeded.');
} catch (error) {
  console.error('Failed to seed example notes.');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  closeDatabase();
}
