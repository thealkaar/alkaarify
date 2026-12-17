<div align="center">

# 🎧 Alkaarify

### Discover Music. Feel the Rhythm. Enjoy Every Beat.

**A modern, full-stack music discovery and playback platform built for a seamless listening experience.**

Powered by **React, TypeScript, Express, Prisma, and YouTube.**

<br/>

![Alkaarify Dashboard](https://github.com/user-attachments/assets/114e5fae-a4dc-4d88-a2cc-705b666a03fe)

<br/>

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

</div>

---

## 🌟 About Alkaarify

**Alkaarify** is a full-stack music discovery and playback web application designed to make finding, organizing, and enjoying music simple and intuitive.

It combines a modern music streaming interface with personalized music libraries, playlists, listening history, and persistent user preferences.

Built with a modular TypeScript architecture, Alkaarify brings together modern frontend technologies, a RESTful backend, database persistence, and YouTube-powered playback.

### 💡 The Idea Behind Alkaarify

> Music is more than entertainment. It's a collection of memories, emotions, and experiences.

Alkaarify was built around a simple idea: create a beautiful, responsive platform where users can discover music, organize their favorite tracks, and enjoy a personalized listening experience.

**Your music. Your playlists. Your vibe.**

---

## ✨ Features

### 🔍 1. Music Discovery & Search

Find music through an intuitive discovery experience.

- Search for music tracks
- Browse curated music collections
- Discover tracks using YouTube Data API
- Access fallback music results when an API key is unavailable
- Explore songs through a responsive interface

### 🎵 2. Music Playback Engine

Enjoy music through an integrated playback experience.

- YouTube IFrame-based playback engine
- Play and pause controls
- Track navigation
- Playback queue management
- Interactive music player
- Animated equalizer visualization

### ❤️ 3. Liked Songs

Build a personal collection of favorite tracks.

- Like your favorite songs
- Save tracks to your music library
- Access liked songs across sessions
- Manage your personalized collection

### 📂 4. Playlist Management

Organize your music according to your preferences.

- Create personalized playlists
- Organize tracks into collections
- Manage saved playlists
- Access playlists through your account

### 🕒 5. Listening History

Keep track of the music you've explored.

- Maintain listening history
- Revisit previously played tracks
- Access past listening activity
- Store listening records persistently

### 🔐 6. User Authentication

Alkaarify includes token-based authentication.

- User authentication
- JWT access tokens
- JWT refresh tokens
- Protected account endpoints
- Authenticated personal music libraries
- Persistent user-specific information

### 🎨 7. Modern User Interface

A responsive music interface built with React and Tailwind CSS.

- Dark-themed design
- Responsive navigation
- Interactive music controls
- Modern component-based architecture
- Smooth application navigation
- Equalizer animations

---

## 📸 Application Preview

### 🎧 Music Discovery & Dashboard

Explore music through a modern, intuitive interface.

![Alkaarify Home](https://github.com/user-attachments/assets/114e5fae-a4dc-4d88-a2cc-705b666a03fe)

### 🎶 Music Library & Playback

Manage your music and enjoy an interactive listening experience.

![Alkaarify Music Player](https://github.com/user-attachments/assets/941b5149-4179-4e20-a441-00d55fa49306)

---

## 🛠️ Tech Stack

Alkaarify follows a modular full-stack TypeScript architecture.

### Frontend

| Technology | Purpose |
|------------|---------|
| React 18 | UI development |
| TypeScript | Type-safe development |
| Vite | Development and build tooling |
| TanStack Router | Client-side routing |
| TanStack Query | Server-state management |
| Zustand | Application state management |
| Tailwind CSS | Styling and responsive design |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Type-safe backend development |
| Prisma | Database ORM |
| SQLite | Application database |
| JWT | Authentication tokens |

### Music Integration

| Technology | Purpose |
|------------|---------|
| YouTube Data API v3 | Music search and discovery |
| YouTube IFrame API | Track playback |
| Custom Audio Engine | Playback integration |
| Curated Tracks | Fallback discovery content |

---

## 🏗️ System Architecture

Alkaarify separates frontend, backend, shared application logic, and audio playback into independent packages.

### 1. React Client

The frontend handles:

- User interface
- Music discovery
- Navigation
- Player controls
- Application state
- API communication

### 2. Express Backend

The backend manages:

- Authentication
- Music search
- User playlists
- Liked tracks
- Listening history
- Database operations

### 3. Shared Core

The core package provides reusable:

- TypeScript types
- Application schemas
- Constants
- Utility functions

### 4. Audio Engine

The audio engine encapsulates YouTube-based playback functionality.

### Application Flow

```text
                 USER
                  |
                  v
          +----------------+
          |  React Client  |
          |   TypeScript   |
          +----------------+
                  |
                  v
          +----------------+
          |  Express API   |
          |    Node.js     |
          +----------------+
             |         |
             v         v
        +---------+  +------------------+
        | Prisma  |  | YouTube Data API |
        | SQLite  |  | Music Discovery  |
        +---------+  +------------------+

          React Client
                |
                v
       +----------------+
       |  Audio Engine  |
       | YouTube IFrame |
       +----------------+
                |
                v
          Music Playback
```

---

## 📁 Project Structure

The application uses a multi-package architecture.

```text
alkaarify/
│
├── packages/
│   │
│   ├── client/                  # React web application
│   │   └── ...
│   │
│   ├── server/                  # Express REST API
│   │   ├── prisma/              # Prisma schema and SQLite DB
│   │   ├── .env.example         # Environment configuration
│   │   └── ...
│   │
│   ├── core/                    # Shared application logic
│   │   └── ...
│   │
│   └── audio-engine/            # YouTube playback integration
│       └── ...
│
└── README.md                    # Project documentation
```

### Package Responsibilities

| Package | Responsibility |
|---------|----------------|
| `client` | Frontend application |
| `server` | Backend API and database |
| `core` | Shared schemas and utilities |
| `audio-engine` | Music playback functionality |

---

## ⚙️ Getting Started

Follow these instructions to run Alkaarify locally.

### Prerequisites

Make sure you have installed:

- **Node.js 18+**
- **npm**
- **Git**
- **YouTube Data API key** (optional)

> A YouTube API key is not required to start the application. Curated demo tracks are used when no API key is configured.

---

## 📥 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/thealkaar/alkaarify.git

cd alkaarify
```

### Step 2: Install and Build Core Package

```bash
cd packages/core

npm install

npm run build
```

### Step 3: Install and Build Audio Engine

```bash
cd ../audio-engine

npm install

npm run build
```

### Step 4: Set Up Backend

```bash
cd ../server

npm install

npm run db:generate

npm run db:push
```

Create the environment file.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS**

```bash
cp .env.example .env
```

### Step 5: Install Frontend Dependencies

```bash
cd ../client

npm install
```

---

## 🔑 Environment Configuration

Configure the backend environment variables inside:

```text
packages/server/.env
```

Example configuration:

```dotenv
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="file:./prisma/dev.db"

# JWT Authentication
JWT_SECRET=replace-with-a-secret-at-least-32-characters

JWT_REFRESH_SECRET=replace-with-another-secret-at-least-32-characters

JWT_EXPIRES_IN=15m

JWT_REFRESH_EXPIRES_IN=30d

# YouTube Data API
YOUTUBE_API_KEY=

# Frontend URL
CLIENT_URL=http://localhost:5173
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment |
| `DATABASE_URL` | SQLite database connection |
| `JWT_SECRET` | Access token signing secret |
| `JWT_REFRESH_SECRET` | Refresh token signing secret |
| `JWT_EXPIRES_IN` | Access token expiration |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration |
| `YOUTUBE_API_KEY` | Optional YouTube Data API key |
| `CLIENT_URL` | Frontend application URL |

### Important Security Notes

- Never commit the `.env` file to GitHub.
- Use strong, unique JWT secrets.
- Use different secrets for access and refresh tokens.
- Keep your YouTube API key private.
- Configure production environment variables securely.

---

## 🎬 YouTube API Configuration

Alkaarify integrates with the YouTube Data API v3 for music discovery.

### Enable YouTube Search

1. Open Google Cloud Console.
2. Create or select a Google Cloud project.
3. Enable **YouTube Data API v3**.
4. Create an appropriate API key.
5. Add the key to the backend environment file.

```dotenv
YOUTUBE_API_KEY=your_youtube_api_key
```

### Without an API Key

Alkaarify supports curated fallback tracks.

This allows the application to demonstrate its discovery and playback interface without requiring a configured YouTube Data API key.

---

## 🚀 Running the Application

Run the backend and frontend in separate terminals.

### Terminal 1: Start Backend

From the project root:

```bash
cd packages/server

npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### Terminal 2: Start Frontend

From the project root:

```bash
cd packages/client

npm run dev
```

Open the application:

```text
http://localhost:5173
```

### Development URLs

| Service | URL |
|---------|-----|
| Web Application | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Health Check | http://localhost:5000/api/health |

---

## 🔌 REST API Overview

Alkaarify provides REST APIs for authentication, music discovery, and personalized user libraries.

### API Endpoints

| Module | Base Route | Purpose |
|--------|------------|---------|
| Health | `/api/health` | API status |
| Authentication | `/api/auth` | User authentication |
| Music Search | `/api/search` | Music discovery |
| Playlists | `/api/playlists` | Playlist management |
| Liked Songs | `/api/likes` | Favorite tracks |
| Listening History | `/api/history` | Playback history |

### Authentication

Most library and account-related endpoints require a valid access token.

Example request header:

```http
Authorization: Bearer <access_token>
```

The backend uses access and refresh tokens to manage authentication.

---

## 💾 Database Management

Alkaarify uses **Prisma ORM with SQLite**.

### Generate Prisma Client

```bash
npm run db:generate
```

Generates the Prisma client based on the database schema.

### Synchronize Database Schema

```bash
npm run db:push
```

Synchronizes the Prisma schema with the database.

### Create and Apply Migrations

```bash
npm run db:migrate
```

Creates and applies database migrations.

### Open Prisma Studio

```bash
npm run db:studio
```

Opens Prisma's database management interface.

> Run these commands from the `packages/server` directory.

---

## 🧪 Development Commands

Commands should be executed from the relevant package directory.

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development/watch mode |
| `npm run build` | Create production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run code linting |
| `npm test` | Execute test suite |
| `npm run start` | Start built backend |

### Database Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Synchronize database schema |
| `npm run db:migrate` | Run database migrations |
| `npm run db:studio` | Launch Prisma Studio |

---

## 🔒 Authentication & Data Persistence

Alkaarify combines token-based authentication with persistent storage.

### Authentication Features

- JWT access tokens
- JWT refresh tokens
- Configurable token expiration
- Protected account routes
- Authenticated access to personal music data

### Persistent Data

The following user data is stored in SQLite through Prisma:

- Playlists
- Liked tracks
- Listening history

The database configuration is managed through Prisma.

---

## 🌐 Responsive Design

Alkaarify provides a modern, dark-themed music interface.

The frontend uses:

- Tailwind CSS for styling
- React for reusable UI components
- Zustand for application state
- TanStack Router for navigation
- TanStack Query for server-state management

The interface includes responsive navigation and interactive player controls.

---

## 🔮 Future Enhancements

Potential improvements for future versions include:

- [ ] Personalized music recommendations
- [ ] Recently trending music discovery
- [ ] Advanced playlist organization
- [ ] Collaborative playlists
- [ ] Music listening analytics
- [ ] Improved search filters
- [ ] Enhanced mobile experience
- [ ] Additional music discovery integrations

> These are potential development ideas and are not part of the currently documented functionality.

---

## 🤝 Contributing

Contributions and suggestions are welcome!

### How to Contribute

1. Fork this repository.

2. Create a feature branch.

```bash
git checkout -b feature/new-feature
```

3. Make your changes.

4. Commit your work.

```bash
git commit -m "Add new feature"
```

5. Push your changes.

```bash
git push origin feature/new-feature
```

6. Open a Pull Request.

---

## 👨‍💻 Developer

<div align="center">

### Alok Kumar

**B.Tech in Computer Science & Engineering**

**Maulana Azad National Institute of Technology (MANIT), Bhopal**

Passionate about full-stack development, software engineering, and building products that combine modern technology with meaningful user experiences.

<br/>

[![GitHub](https://img.shields.io/badge/GitHub-thealkaar-181717?style=for-the-badge&logo=github)](https://github.com/thealkaar)

</div>

---

## ⭐ Support the Project

If you like Alkaarify, consider giving this repository a ⭐.

Your support motivates further development and improvements.

---

<div align="center">

# 🎧 Alkaarify

### Your Music. Your Mood. Your World.

**Discover more. Listen better. Feel every beat.**

<br/>

Made with ❤️ by **Alok Kumar**

</div>
