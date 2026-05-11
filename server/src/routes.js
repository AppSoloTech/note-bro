import express from 'express';
import {
  createNote,
  deleteNote,
  getNoteById,
  listNotes,
  updateNote
} from './notesRepository.js';

export const apiRouter = express.Router();

apiRouter.get('/health', (req, res) => {
  res.json({ ok: true, service: 'note-bro-api' });
});

apiRouter.get('/notes', async (req, res, next) => {
  try {
    const notes = await listNotes(req.query.search);
    res.json(notes);
  } catch (error) {
    next(error);
  }
});

apiRouter.get('/notes/:id', async (req, res, next) => {
  try {
    const note = await getNoteById(req.params.id);

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    res.json(note);
  } catch (error) {
    next(error);
  }
});

apiRouter.post('/notes', async (req, res, next) => {
  try {
    const note = await createNote(req.body);
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
});

apiRouter.put('/notes/:id', async (req, res, next) => {
  try {
    const note = await updateNote(req.params.id, req.body);

    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    res.json(note);
  } catch (error) {
    next(error);
  }
});

apiRouter.delete('/notes/:id', async (req, res, next) => {
  try {
    const result = await deleteNote(req.params.id);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
