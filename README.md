# Alkaarify

Alkaarify is a full-stack music discovery and playback app. The React interface uses a Node.js/Express API for search, authentication, playlists, liked songs, and listening history. Tracks are discovered through the YouTube Data API when configured, with a small demo catalog available without an API key.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Optional: a YouTube Data API v3 key for live search
- Optional: PostgreSQL; SQLite is used by default

## Setup

Install dependencies from the repository root:

```sh
npm run install-all
```

Create the server environment file:

```powershell
Copy-Item server/.env.example server/.env
```

On macOS or Linux, use `cp server/.env.example server/.env`. Set `SESSION_SECRET` to a unique, random value before deployment. `YOUTUBE_API_KEY` and `DATABASE_URL` are optional for local development.

Start the client and API together:

```sh
npm run dev
```

Open <http://localhost:5173>. The API listens on <http://localhost:5000>; its health endpoint is `/api/health`.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the client and server in development mode |
| `npm run build` | Build the client for production |
| `npm run lint` | Lint the client |
| `npm run start` | Start the API server |
| `npm run test:api` | Run the API integration checks against a running local server |

The API integration checks create a test account and sample data in the configured database. Use a disposable local database when running them.

## Configuration

Configure these values in `server/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000` |
| `SESSION_SECRET` | No for local development | Session signing secret; set a unique random value for deployment |
| `DATABASE_URL` | No | PostgreSQL connection URL; when omitted, the server uses `server/data/alkaarify.db` |
| `YOUTUBE_API_KEY` | No | YouTube Data API v3 key for live search |

Keep `.env` files and local database files private. They are excluded from Git; only `server/.env.example` belongs in the repository. The YouTube API key is read by the server and should not be added to client configuration.

## Project layout

- `client/` — React, Vite, and Tailwind CSS application
- `server/src/routes/` — Authentication, search, playlists, likes, and history endpoints
- `server/src/config/db.js` — PostgreSQL and SQLite database setup
- `server/test-api.js` — API integration checks

## API overview

- `/api/auth` — Registration, login, logout, session lookup, and password recovery
- `/api/search` — Song search
- `/api/playlists` — Playlist and playlist-track operations
- `/api/likes` — Liked songs
- `/api/history` — Listening history
