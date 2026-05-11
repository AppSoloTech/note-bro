import { db } from './db.js';

const noteColumns = `
  id,
  title,
  body,
  category,
  tags,
  created_at,
  updated_at
`;

function normalizeNoteInput(input) {
  return {
    title: String(input.title || '').trim(),
    body: String(input.body || ''),
    category: String(input.category || '').trim(),
    tags: Array.isArray(input.tags)
      ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : String(input.tags || '')
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
  };
}

export async function listNotes(search = '') {
  const query = String(search || '').trim();

  if (!query) {
    return db.any(`SELECT ${noteColumns} FROM notes ORDER BY updated_at DESC, id DESC`);
  }

  return db.any(
    `
      SELECT ${noteColumns}
      FROM notes
      WHERE title ILIKE $1
        OR body ILIKE $1
        OR category ILIKE $1
        OR array_to_string(tags, ' ') ILIKE $1
      ORDER BY updated_at DESC, id DESC
    `,
    [`%${query}%`]
  );
}

export function getNoteById(id) {
  return db.oneOrNone(`SELECT ${noteColumns} FROM notes WHERE id = $1`, [id]);
}

export function createNote(input) {
  const note = normalizeNoteInput(input);

  return db.one(
    `
      INSERT INTO notes (title, body, category, tags)
      VALUES ($/title/, $/body/, $/category/, $/tags/)
      RETURNING ${noteColumns}
    `,
    note
  );
}

export function updateNote(id, input) {
  const note = normalizeNoteInput(input);

  return db.oneOrNone(
    `
      UPDATE notes
      SET title = $/title/,
          body = $/body/,
          category = $/category/,
          tags = $/tags/,
          updated_at = NOW()
      WHERE id = $/id/
      RETURNING ${noteColumns}
    `,
    { id, ...note }
  );
}

export function deleteNote(id) {
  return db.result('DELETE FROM notes WHERE id = $1', [id]);
}
