import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createNote, deleteNote, getNotes, updateNote } from './api';
import './styles.css';

const EMPTY_NOTE = {
  title: '',
  body: '',
  category: '',
  tags: ''
};

function toTagString(tags) {
  return Array.isArray(tags) ? tags.join(', ') : '';
}

function toTagArray(tags) {
  return tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(value));
}

function App() {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(EMPTY_NOTE);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const saveTimerRef = useRef(null);
  const skipAutosaveRef = useRef(true);

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedId) || null,
    [notes, selectedId]
  );

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    loadNotes(search);
  }, [search]);

  useEffect(() => {
    skipAutosaveRef.current = true;

    if (!selectedNote) {
      setDraft(EMPTY_NOTE);
      return;
    }

    setDraft({
      title: selectedNote.title,
      body: selectedNote.body,
      category: selectedNote.category,
      tags: toTagString(selectedNote.tags)
    });
  }, [selectedNote]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    if (skipAutosaveRef.current) {
      skipAutosaveRef.current = false;
      return;
    }

    window.clearTimeout(saveTimerRef.current);
    setStatus('Saving...');

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const saved = await updateNote(selectedId, {
          ...draft,
          tags: toTagArray(draft.tags)
        });

        setNotes((current) => current.map((note) => (note.id === saved.id ? saved : note)));
        setStatus('Saved');
      } catch (error) {
        setStatus(error.message);
      }
    }, 700);

    return () => window.clearTimeout(saveTimerRef.current);
  }, [draft, selectedId]);

  async function loadNotes(nextSearch = '') {
    try {
      setIsLoading(true);
      const data = await getNotes(nextSearch);
      setNotes(data);
      setSelectedId((currentId) =>
        data.some((note) => note.id === currentId) ? currentId : data[0]?.id || null
      );
    } catch (error) {
      setStatus(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreate() {
    try {
      const note = await createNote({
        title: 'Untitled note',
        body: '',
        category: 'Personal',
        tags: []
      });

      setNotes((current) => [note, ...current]);
      setSelectedId(note.id);
      setStatus('Created');
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleDelete() {
    if (!selectedId) {
      return;
    }

    const noteTitle = selectedNote?.title || 'this note';
    const confirmed = window.confirm(`Delete "${noteTitle}"?`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteNote(selectedId);
      const remaining = notes.filter((note) => note.id !== selectedId);
      setNotes(remaining);
      setSelectedId(remaining[0]?.id || null);
      setStatus('Deleted');
    } catch (error) {
      setStatus(error.message);
    }
  }

  function updateDraft(field, value) {
    setDraft((current) => ({
      ...current,
      [field]: value
    }));
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div>
            <p className="eyebrow">Smart Notes</p>
            <h1>Note Bro</h1>
          </div>
          <button className="icon-button" onClick={() => setIsDark((value) => !value)} title="Toggle dark mode">
            {isDark ? '☀' : '☾'}
          </button>
        </div>

        <label className="search-box">
          <span>Search</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Title, body, category, tags"
          />
        </label>

        <button className="primary-button" onClick={handleCreate}>
          New note
        </button>

        <div className="note-list" aria-live="polite">
          {isLoading ? (
            <p className="empty-message">Loading notes...</p>
          ) : notes.length === 0 ? (
            <p className="empty-message">No notes found.</p>
          ) : (
            notes.map((note) => (
              <button
                className={`note-card ${note.id === selectedId ? 'active' : ''}`}
                key={note.id}
                onClick={() => setSelectedId(note.id)}
              >
                <strong>{note.title || 'Untitled note'}</strong>
                <span>{note.category || 'Uncategorized'}</span>
                <small>{note.body || 'No body text yet.'}</small>
              </button>
            ))
          )}
        </div>
      </aside>

      <section className="editor">
        {selectedId ? (
          <>
            <div className="editor-toolbar">
              <div>
                <p className="eyebrow">{status || 'Ready'}</p>
                {selectedNote?.updated_at && <span>Updated {formatDate(selectedNote.updated_at)}</span>}
              </div>
              <button className="danger-button" onClick={handleDelete}>
                Delete
              </button>
            </div>

            <input
              className="title-input"
              value={draft.title}
              onChange={(event) => updateDraft('title', event.target.value)}
              placeholder="Note title"
            />

            <div className="meta-grid">
              <label>
                Category
                <input
                  value={draft.category}
                  onChange={(event) => updateDraft('category', event.target.value)}
                  placeholder="Personal"
                />
              </label>
              <label>
                Tags
                <input
                  value={draft.tags}
                  onChange={(event) => updateDraft('tags', event.target.value)}
                  placeholder="ideas, work, follow-up"
                />
              </label>
            </div>

            <textarea
              className="body-input"
              value={draft.body}
              onChange={(event) => updateDraft('body', event.target.value)}
              placeholder="Start writing..."
            />
          </>
        ) : (
          <div className="blank-state">
            <h2>Your notes will appear here</h2>
            <p>Create a note to start writing, or adjust your search.</p>
            <button className="primary-button" onClick={handleCreate}>
              New note
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
