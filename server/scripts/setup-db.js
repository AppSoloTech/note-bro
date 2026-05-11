import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, closeDatabase } from '../src/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');

try {
  const schema = await fs.readFile(schemaPath, 'utf8');
  await db.none(schema);
  console.log('Database schema is ready.');
} catch (error) {
  console.error('Failed to set up database schema.');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  closeDatabase();
}
