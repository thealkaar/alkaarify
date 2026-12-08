const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

let dbType = 'sqlite';
let pool = null;
let sqliteDb = null;

// Initialize Database
async function initDatabase() {
  if (process.env.DATABASE_URL) {
    try {
      const { Pool } = require('pg');
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
      });
      // Test PostgreSQL connection
      await pool.query('SELECT NOW()');
      dbType = 'postgres';
      console.log('✅ Connected to PostgreSQL database');
      await createTablesPostgres();
      return;
    } catch (err) {
      console.warn('⚠️ Failed to connect to PostgreSQL (' + err.message + '). Falling back to embedded SQLite database.');
      pool = null;
    }
  }

  // Fallback to SQLite
  dbType = 'sqlite';
  const sqlite3 = require('sqlite3').verbose();
  const dataDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'alkaarify.db');

  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('❌ Failed to connect to SQLite:', err.message);
    } else {
      console.log(`✅ Connected to SQLite database at: ${dbPath}`);
    }
  });

  await createTablesSqlite();
}

async function createTablesPostgres() {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      security_question VARCHAR(255) NOT NULL,
      security_answer_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS playlists (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL,
      description TEXT DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS playlist_songs (
      id SERIAL PRIMARY KEY,
      playlist_id INTEGER NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
      video_id VARCHAR(50) NOT NULL,
      title TEXT NOT NULL,
      artist VARCHAR(255) NOT NULL,
      thumbnail_url TEXT NOT NULL,
      duration VARCHAR(20) DEFAULT '0:00',
      duration_sec INTEGER DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0,
      added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS likes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      video_id VARCHAR(50) NOT NULL,
      title TEXT NOT NULL,
      artist VARCHAR(255) NOT NULL,
      thumbnail_url TEXT NOT NULL,
      duration VARCHAR(20) DEFAULT '0:00',
      duration_sec INTEGER DEFAULT 0,
      liked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT unique_user_like UNIQUE (user_id, video_id)
    );

    CREATE TABLE IF NOT EXISTS history (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      video_id VARCHAR(50) NOT NULL,
      title TEXT NOT NULL,
      artist VARCHAR(255) NOT NULL,
      thumbnail_url TEXT NOT NULL,
      duration VARCHAR(20) DEFAULT '0:00',
      duration_sec INTEGER DEFAULT 0,
      played_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_playlist_songs_playlist ON playlist_songs(playlist_id);
    CREATE INDEX IF NOT EXISTS idx_likes_user ON likes(user_id);
    CREATE INDEX IF NOT EXISTS idx_history_user ON history(user_id);
  `;
  await pool.query(schema);
  console.log('✅ PostgreSQL tables verified/created.');
}

function createTablesSqlite() {
  return new Promise((resolve, reject) => {
    sqliteDb.serialize(() => {
      sqliteDb.run('PRAGMA foreign_keys = ON');

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          security_question TEXT NOT NULL,
          security_answer_hash TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS playlists (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          description TEXT DEFAULT '',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS playlist_songs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          playlist_id INTEGER NOT NULL,
          video_id TEXT NOT NULL,
          title TEXT NOT NULL,
          artist TEXT NOT NULL,
          thumbnail_url TEXT NOT NULL,
          duration TEXT DEFAULT '0:00',
          duration_sec INTEGER DEFAULT 0,
          position INTEGER NOT NULL DEFAULT 0,
          added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS likes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          video_id TEXT NOT NULL,
          title TEXT NOT NULL,
          artist TEXT NOT NULL,
          thumbnail_url TEXT NOT NULL,
          duration TEXT DEFAULT '0:00',
          duration_sec INTEGER DEFAULT 0,
          liked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(user_id, video_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          video_id TEXT NOT NULL,
          title TEXT NOT NULL,
          artist TEXT NOT NULL,
          thumbnail_url TEXT NOT NULL,
          duration TEXT DEFAULT '0:00',
          duration_sec INTEGER DEFAULT 0,
          played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) {
          console.error('Error creating SQLite tables:', err);
          return reject(err);
        }
        console.log('✅ SQLite schema ready.');
        resolve();
      });
    });
  });
}

// Unified query wrapper supporting $1, $2 params for Postgres & SQLite
async function query(text, params = []) {
  if (dbType === 'postgres' && pool) {
    const res = await pool.query(text, params);
    return { rows: res.rows, rowCount: res.rowCount };
  }

  // SQLite execution
  return new Promise((resolve, reject) => {
    // Replace $1, $2 with ? for SQLite
    let sqliteQuery = text.replace(/\$(\d+)/g, '?');
    
    // Check if query is returning rows (SELECT or RETURNING clause)
    const isSelect = /^\s*(SELECT|WITH)/i.test(sqliteQuery);
    const hasReturning = /RETURNING\s+/i.test(sqliteQuery);

    if (isSelect) {
      sqliteDb.all(sqliteQuery, params, (err, rows) => {
        if (err) return reject(err);
        resolve({ rows: rows || [], rowCount: (rows || []).length });
      });
    } else if (hasReturning) {
      // In SQLite >= 3.35, RETURNING works with .all
      sqliteDb.all(sqliteQuery, params, function(err, rows) {
        if (err) {
          // If RETURNING fails on older sqlite versions, fallback to run + lastID
          const stripped = sqliteQuery.replace(/RETURNING\s+[\s\S]+/i, '');
          sqliteDb.run(stripped, params, function(runErr) {
            if (runErr) return reject(runErr);
            resolve({ rows: [{ id: this.lastID }], rowCount: this.changes, lastID: this.lastID });
          });
        } else {
          resolve({ rows: rows || [], rowCount: (rows || []).length });
        }
      });
    } else {
      sqliteDb.run(sqliteQuery, params, function(err) {
        if (err) return reject(err);
        resolve({ rows: [], rowCount: this.changes, lastID: this.lastID });
      });
    }
  });
}

module.exports = {
  initDatabase,
  query,
  getDbType: () => dbType
};
