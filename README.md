# 🎵 Alkaarify — Next-Gen Web Music Player

**Alkaarify** is a full-stack, Spotify-grade music streaming web application designed with a custom visual identity (**Warm Obsidian & Burnished Amber**). Search and audio streaming are powered under the hood by YouTube (YouTube Data API v3 + invisible YouTube IFrame Player engine), wrapped in a custom UI/UX with zero YouTube branding visible to the user.

---

## 🌟 Highlights & Features

- **Distinctive Visual Identity**: Warm obsidian (`#07080b`), slate glass panels, and burnished amber/copper highlights with an animated equalizer visualizer and custom typography (no cliché generic purple gradients).
- **Debounced Instant Search**: 400ms debounced search-as-you-type querying the Express backend proxy. Cleans video metadata with regex (stripping `[Official Music Video]`, `(Lyrics)`, `HD`, etc.) and formats ISO 8601 durations.
- **Invisible YouTube Playback Engine**: Complete custom player bar controlling an invisible 1x1px offscreen YouTube IFrame player. Handles player states, buffer transitions, auto-advancing on track completion, and auto-skipping unavailable/unembeddable tracks with subtle toast notifications.
- **Full Player Bar Controls**: Play/pause with amber glow, draggable seekbar, volume slider with mute toggle, repeat (off / all / one), shuffle, and an interactive slide-out **Play Queue Drawer** with track reordering.
- **Custom Playlists & Drag/Move Reordering**: Create, edit, and delete playlists with custom descriptions. Add songs from anywhere, reorder tracks up/down with live persistence, and remove tracks.
- **"Liked Songs" Smart Playlist**: 1-click heart icon on any track with instant optimistic updates across all views.
- **Recently Played History**: Automatically logs streamed tracks and provides a history view with replay and clear history features.
- **User Authentication & Recovery**:
  - Username-based registration (unique validation).
  - Bcrypt hashing for passwords and security questions.
  - Security Question & Answer reset flow (case-insensitive answer matching).
  - Session-based authentication with secure cookie persistence.
- **Zero-Config Database Adapter**: Dual database engine supporting PostgreSQL via `DATABASE_URL` as well as embedded local SQLite fallback for instant out-of-the-box development.

---

## 🏗️ Architecture & Tech Stack

```
alkaarify/
├── client/                     # React (Vite) + Tailwind CSS + Lucide Icons
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/           # Auth modal (Login / Register / Forgot Password)
│   │   │   ├── layout/         # Sidebar, TopNav, MobileNav
│   │   │   ├── player/         # PlayerBar, Seekbar, QueueDrawer, HiddenYouTubePlayer, Equalizer
│   │   │   ├── playlist/       # PlaylistModal, AddToPlaylistDropdown
│   │   │   ├── search/         # SearchHero, SongCard, SongRow
│   │   │   └── views/          # HomeView, SearchView, LikedSongsView, HistoryView, PlaylistDetailView
│   │   ├── context/            # AuthContext, PlayerContext, LikesContext, PlaylistContext, ToastContext
│   │   ├── services/           # Axios API client
│   │   ├── utils/              # Time formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Node.js + Express
│   ├── src/
│   │   ├── config/             # Dual-engine DB (PostgreSQL + SQLite)
│   │   ├── middleware/         # Auth session middleware
│   │   ├── routes/             # /api/auth, /api/search, /api/playlists, /api/likes, /api/history
│   │   ├── services/           # YouTube API search proxy, metadata cleaner & curated fallback
│   │   └── index.js            # Express server
│   ├── .env.example
│   ├── .env
│   └── test-api.js             # Automated end-to-end backend test suite
├── README.md
└── package.json                # Monorepo runner (concurrently)
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9+
- *(Optional)* **PostgreSQL**: If you want to use PostgreSQL instead of SQLite, have a Postgres database instance running.

---

### 2. Installation

Clone or open the workspace and install all dependencies:

```bash
# Install root, server, and client packages
npm run install-all
```

Alternatively, install individually:
```bash
npm install
npm install --prefix server
npm install --prefix client
```

---

### 3. Environment Configuration

Copy the example environment file in `server/`:

```bash
# In server directory
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=5000
SESSION_SECRET=your_super_secret_session_key_here

# Optional: PostgreSQL Connection URL (leave empty to use local embedded SQLite)
# Example: postgresql://postgres:password@localhost:5432/alkaarify
DATABASE_URL=

# Optional: YouTube Data API v3 Key (from Google Cloud Console)
# If left empty, Alkaarify runs with an enriched playable seed catalog
YOUTUBE_API_KEY=
```

---

### 4. Running the Application

To run both backend and frontend concurrently with a single command:

```bash
npm run dev
```

- **Frontend Client**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`

---

### 5. Running Automated Backend Tests

To verify all backend endpoints, authentication, playlists, likes, history, and search proxy:

```bash
node server/test-api.js
```

---

## 📡 API Reference

### Auth
- `POST /api/auth/register` — Register username, password, security question & answer.
- `POST /api/auth/login` — Sign in with username & password.
- `POST /api/auth/logout` — Sign out and destroy session.
- `GET /api/auth/me` — Check current session info.
- `GET /api/auth/forgot-password/question?username=` — Retrieve security question.
- `POST /api/auth/forgot-password/reset` — Verify answer and reset password.

### Search
- `GET /api/search?q=:query&limit=20` — Server-side YouTube search proxy with metadata sanitation.

### Playlists
- `GET /api/playlists` — List all playlists for authenticated user.
- `POST /api/playlists` — Create new playlist.
- `GET /api/playlists/:id` — Get playlist details and ordered songs.
- `PUT /api/playlists/:id` — Update playlist name & description.
- `DELETE /api/playlists/:id` — Delete playlist.
- `POST /api/playlists/:id/songs` — Add track to playlist.
- `DELETE /api/playlists/:id/songs/:songId` — Remove track from playlist.
- `PUT /api/playlists/:id/reorder` — Reorder track positions.

### Likes
- `GET /api/likes` — Fetch all liked songs.
- `GET /api/likes/ids` — Fetch liked video IDs for instant UI heart states.
- `POST /api/likes` — Add song to Liked Songs.
- `DELETE /api/likes/:videoId` — Remove song from Liked Songs.

### History
- `GET /api/history` — Fetch recently played listening history.
- `POST /api/history` — Record played song.
- `DELETE /api/history` — Clear listening history.

---

## 🔒 Security & Privacy
- YouTube Data API keys remain strictly server-side and are never exposed to client browsers.
- Passwords and security answers are salted and hashed using `bcrypt` (10 rounds).
- Audio is streamed strictly via the official YouTube IFrame Player engine in compliance with YouTube terms.
