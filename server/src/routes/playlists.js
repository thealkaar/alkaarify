const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all playlist routes
router.use(requireAuth);

// 1. Get all playlists for current user
router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const query = `
      SELECT 
        p.id, 
        p.name, 
        p.description, 
        p.created_at,
        COUNT(ps.id) AS song_count,
        (
          SELECT ps2.thumbnail_url 
          FROM playlist_songs ps2 
          WHERE ps2.playlist_id = p.id 
          ORDER BY ps2.position ASC, ps2.id ASC 
          LIMIT 1
        ) AS cover_image
      FROM playlists p
      LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
      WHERE p.user_id = $1
      GROUP BY p.id, p.name, p.description, p.created_at
      ORDER BY p.created_at DESC
    `;

    const result = await db.query(query, [userId]);
    return res.json({ playlists: result.rows });
  } catch (err) {
    console.error('Fetch playlists error:', err);
    return res.status(500).json({ error: 'Failed to retrieve playlists' });
  }
});

// 2. Create a new playlist
router.post('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    const result = await db.query(
      `INSERT INTO playlists (user_id, name, description)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, created_at`,
      [userId, name.trim(), description ? description.trim() : '']
    );

    let newPlaylist = result.rows[0];
    if (!newPlaylist || !newPlaylist.id) {
      const fetched = await db.query(
        'SELECT id, name, description, created_at FROM playlists WHERE user_id = $1 ORDER BY id DESC LIMIT 1',
        [userId]
      );
      newPlaylist = fetched.rows[0];
    }

    return res.status(201).json({
      message: 'Playlist created',
      playlist: {
        ...newPlaylist,
        song_count: 0,
        cover_image: null
      }
    });

  } catch (err) {
    console.error('Create playlist error:', err);
    return res.status(500).json({ error: 'Failed to create playlist' });
  }
});

// 3. Get specific playlist by ID with songs
router.get('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const playlistId = parseInt(req.params.id, 10);

    const playlistResult = await db.query(
      'SELECT id, user_id, name, description, created_at FROM playlists WHERE id = $1 AND user_id = $2',
      [playlistId, userId]
    );

    if (playlistResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    const songsResult = await db.query(
      `SELECT id, playlist_id, video_id, title, artist, thumbnail_url, duration, duration_sec, position, added_at
       FROM playlist_songs
       WHERE playlist_id = $1
       ORDER BY position ASC, id ASC`,
      [playlistId]
    );

    return res.json({
      playlist: playlistResult.rows[0],
      songs: songsResult.rows
    });

  } catch (err) {
    console.error('Get playlist detail error:', err);
    return res.status(500).json({ error: 'Failed to load playlist' });
  }
});

// 4. Update playlist name/description
router.put('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const playlistId = parseInt(req.params.id, 10);
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    const checkResult = await db.query('SELECT id FROM playlists WHERE id = $1 AND user_id = $2', [playlistId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    await db.query(
      'UPDATE playlists SET name = $1, description = $2 WHERE id = $3 AND user_id = $4',
      [name.trim(), (description || '').trim(), playlistId, userId]
    );

    return res.json({ message: 'Playlist updated successfully' });

  } catch (err) {
    console.error('Update playlist error:', err);
    return res.status(500).json({ error: 'Failed to update playlist' });
  }
});

// 5. Delete playlist
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const playlistId = parseInt(req.params.id, 10);

    const checkResult = await db.query('SELECT id FROM playlists WHERE id = $1 AND user_id = $2', [playlistId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Delete songs in playlist
    await db.query('DELETE FROM playlist_songs WHERE playlist_id = $1', [playlistId]);
    await db.query('DELETE FROM playlists WHERE id = $1 AND user_id = $2', [playlistId, userId]);

    return res.json({ message: 'Playlist deleted successfully' });

  } catch (err) {
    console.error('Delete playlist error:', err);
    return res.status(500).json({ error: 'Failed to delete playlist' });
  }
});

// 6. Add song to playlist
router.post('/:id/songs', async (req, res) => {
  try {
    const userId = req.session.userId;
    const playlistId = parseInt(req.params.id, 10);
    const { video_id, title, artist, thumbnail_url, duration, duration_sec } = req.body;

    if (!video_id || !title) {
      return res.status(400).json({ error: 'Song video_id and title are required' });
    }

    // Verify ownership of playlist
    const checkResult = await db.query('SELECT id FROM playlists WHERE id = $1 AND user_id = $2', [playlistId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Get maximum position
    const posResult = await db.query(
      'SELECT COALESCE(MAX(position), -1) AS max_pos FROM playlist_songs WHERE playlist_id = $1',
      [playlistId]
    );
    const nextPosition = (posResult.rows[0]?.max_pos ?? -1) + 1;

    const insertResult = await db.query(
      `INSERT INTO playlist_songs (playlist_id, video_id, title, artist, thumbnail_url, duration, duration_sec, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, playlist_id, video_id, title, artist, thumbnail_url, duration, duration_sec, position, added_at`,
      [
        playlistId,
        video_id,
        title,
        artist || 'Unknown Artist',
        thumbnail_url || '',
        duration || '3:30',
        duration_sec || 210,
        nextPosition
      ]
    );

    let song = insertResult.rows[0];
    if (!song || !song.id) {
      const fetched = await db.query(
        'SELECT * FROM playlist_songs WHERE playlist_id = $1 ORDER BY id DESC LIMIT 1',
        [playlistId]
      );
      song = fetched.rows[0];
    }

    return res.status(201).json({
      message: 'Song added to playlist',
      song
    });

  } catch (err) {
    console.error('Add song to playlist error:', err);
    return res.status(500).json({ error: 'Failed to add song to playlist' });
  }
});

// 7. Remove song from playlist
router.delete('/:id/songs/:songId', async (req, res) => {
  try {
    const userId = req.session.userId;
    const playlistId = parseInt(req.params.id, 10);
    const songId = parseInt(req.params.songId, 10);

    const checkResult = await db.query('SELECT id FROM playlists WHERE id = $1 AND user_id = $2', [playlistId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    await db.query('DELETE FROM playlist_songs WHERE id = $1 AND playlist_id = $2', [songId, playlistId]);
    return res.json({ message: 'Song removed from playlist' });

  } catch (err) {
    console.error('Remove song from playlist error:', err);
    return res.status(500).json({ error: 'Failed to remove song' });
  }
});

// 8. Reorder songs in playlist
router.put('/:id/reorder', async (req, res) => {
  try {
    const userId = req.session.userId;
    const playlistId = parseInt(req.params.id, 10);
    const { song_ids } = req.body; // Array of song IDs in new order: [id1, id2, id3]

    if (!Array.isArray(song_ids)) {
      return res.status(400).json({ error: 'song_ids array is required' });
    }

    const checkResult = await db.query('SELECT id FROM playlists WHERE id = $1 AND user_id = $2', [playlistId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Update each song's position
    for (let index = 0; index < song_ids.length; index++) {
      const sId = parseInt(song_ids[index], 10);
      await db.query(
        'UPDATE playlist_songs SET position = $1 WHERE id = $2 AND playlist_id = $3',
        [index, sId, playlistId]
      );
    }

    return res.json({ message: 'Playlist reordered successfully' });

  } catch (err) {
    console.error('Reorder playlist error:', err);
    return res.status(500).json({ error: 'Failed to reorder songs' });
  }
});

module.exports = router;
