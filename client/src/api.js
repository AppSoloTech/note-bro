const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getNotes(search = '') {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set('search', search.trim());
  }

  const query = params.toString();
  return request(`/api/notes${query ? `?${query}` : ''}`);
}

export function createNote(note) {
  return request('/api/notes', {
    method: 'POST',
    body: JSON.stringify(note)
  });
}

export function updateNote(id, note) {
  return request(`/api/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(note)
  });
}

export function deleteNote(id) {
  return request(`/api/notes/${id}`, {
    method: 'DELETE'
  });
}
