# Note Bro

A beginner-friendly full-stack Smart Notes app built with React, Vite,
Express, PostgreSQL, pg-promise, and plain CSS.

The app supports creating, editing, deleting, searching, tagging, categorizing,
dark mode, and simple autosave while editing.

## Project Structure

```text
note-bro/
  client/              React + Vite frontend
  server/              Express + PostgreSQL API
  prompts/             Original app prompt
  package.json         Root scripts for local work and Heroku
  Procfile             Heroku web process
```

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL

## Environment Variables

The backend chooses its database from `RUN_ENV`. The existing root `.env` is
supported for local and Heroku database credentials.

### Backend

Create `server/.env` from `server/.env.example`, or keep the provided root
`.env` with these values:

```bash
DB_HOST=localhost
DB_PORT=5432
DB_NAME=note_bro
DB_USER=postgres
DB_PASSWORD=postgres
DB_HEROKU=postgres://user:password@host:5432/database
RUN_ENV=dev
CLIENT_ORIGIN=http://localhost:5173
PORT=5000
```

Use `RUN_ENV=dev` for the local PostgreSQL fields. Use `RUN_ENV=prod` for the
Heroku connection string in `DB_HEROKU`:

```bash
DB_HEROKU=postgres://user:password@host:5432/database
RUN_ENV=prod
CLIENT_ORIGIN=https://your-app-name.herokuapp.com
NODE_ENV=production
```

### Frontend

Create `client/.env` from `client/.env.example`:

```bash
VITE_API_BASE_URL=http://localhost:5000
```

In production, the frontend is served by Express and can use same-origin API
requests, so `VITE_API_BASE_URL` can be omitted unless the API is hosted
elsewhere.

## Local Setup

Install dependencies:

```bash
npm run install:all
```

Create the notes table:

```bash
npm run db:setup
```

Seed example notes:

```bash
npm run db:seed
```

Run the backend API:

```bash
npm run dev:server
```

In another terminal, run the React app:

```bash
npm run dev:client
```

Open the URL Vite prints, usually `http://localhost:5173`.

## API Routes

- `GET /api/health`
- `GET /api/notes`
- `GET /api/notes?search=example`
- `GET /api/notes/:id`
- `POST /api/notes`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`

Example note payload:

```json
{
  "title": "Meeting notes",
  "body": "Discuss launch checklist.",
  "category": "Work",
  "tags": ["planning", "launch"]
}
```

## Production And Heroku

This repository is Heroku-friendly as one push. The root `package.json` installs
client and server dependencies, builds the Vite app during `heroku-postbuild`,
and starts the Express server. In production, Express serves `client/dist`.

Create the Heroku app and add PostgreSQL:

```bash
heroku create your-app-name
heroku addons:create heroku-postgresql:essential-0
heroku config:set NODE_ENV=production
heroku config:set RUN_ENV=prod
heroku config:set DB_HEROKU='your-heroku-postgres-connection-string'
heroku config:set CLIENT_ORIGIN=https://your-app-name.herokuapp.com
git push heroku main
```

After deployment, set up the database:

```bash
heroku run npm run db:setup
heroku run npm run db:seed
```

If your default branch is `master`, push with:

```bash
git push heroku master
```
