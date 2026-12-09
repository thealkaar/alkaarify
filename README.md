# Alkaarify

Alkaarify is a full-stack music discovery and playback web application built with React, Express, Prisma, and a YouTube audio backend.

## Features

- Search for music tracks and browse curated results
- Stream tracks through the YouTube IFrame audio engine
- Persistent likes, listening history, and playlists
- Authentication with access and refresh tokens
- Queue, player controls, equalizer animation, and responsive navigation
- Dark, modern Tailwind CSS interface

## Tech Stack

- **Client:** React 18, TypeScript, Vite, TanStack Router/Query, Zustand, Tailwind CSS
- **Server:** Node.js, Express, TypeScript, Prisma
- **Database:** SQLite
- **Shared packages:** Core schemas/utilities and audio engine
- **Music source:** YouTube Data API, with curated fallback tracks

## Project Structure

```text
packages/
  client/        React web application
  server/        Express API and Prisma database
  core/          Shared types, schemas, constants, and utilities
  audio-engine/  YouTube playback engine
```

## Prerequisites

- Node.js 18 or newer
- npm
- A YouTube Data API key (optional; curated tracks are used when omitted)

## Setup

Install and build each package:

```powershell
cd packages\core
npm install
npm run build

cd ..\audio-engine
npm install
npm run build

cd ..\server
npm install
npm run db:generate
npm run db:push
Copy-Item .env.example .env

cd ..\client
npm install
```

Edit `packages\server\.env` and set at least:

```dotenv
PORT=5000
NODE_ENV=development
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET=replace-with-a-secret-at-least-32-characters
JWT_REFRESH_SECRET=replace-with-another-secret-at-least-32-characters
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
YOUTUBE_API_KEY=
CLIENT_URL=http://localhost:5173
```

To enable YouTube search results, add a YouTube Data API v3 key to `YOUTUBE_API_KEY`. Without a key, the API falls back to curated demo tracks.

## Running the Application

Start the API:

```powershell
cd packages\server
npm run dev
```

In a separate terminal, start the client:

```powershell
cd packages\client
npm run dev
```

- Web app: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Available API Routes

| Area | Base route |
| --- | --- |
| Health | `/api/health` |
| Authentication | `/api/auth` |
| Search | `/api/search` |
| Playlists | `/api/playlists` |
| Likes | `/api/likes` |
| History | `/api/history` |

Most library and account routes require a bearer access token.

## Package Commands

Run these commands from the package directory:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the package in development/watch mode |
| `npm run build` | Create a production build |
| `npm run start` | Start the built server (server only) |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run lint` | Run the package linter |
| `npm test` | Run the package test suite |

The server also provides:

```text
npm run db:generate  Generate the Prisma client
npm run db:push      Sync the SQLite schema
npm run db:migrate   Create and apply migrations
npm run db:studio    Open Prisma Studio
```
