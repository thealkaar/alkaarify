const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// 1. Get all liked songs
router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const result = await db.query(
      `SELECT id, video_id, title, artist, thumbnail_url, duration, duration_sec, liked_at
       FROM likes
       WHERE user_id = $1
       ORDER BY liked_at DESC, id DESC`,
      [userId]
    );

    return res.json({ likes: result.rows });
  } catch (err) {
    console.error('Get likes error:', err);
    return res.status(500).json({ error: 'Failed to retrieve liked songs' });
  }
});

// 2. Get set of liked video IDs (for instant heart icon state)
router.get('/ids', async (req, res) => {
  try {
    const userId = req.session.userId;
    const result = await db.query('SELECT video_id FROM likes WHERE user_id = $1', [userId]);
    const ids = result.rows.map(r => r.video_id);
    return res.json({ likedVideoIds: ids });
  } catch (err) {
    console.error('Get liked IDs error:', err);
    return res.status(500).json({ error: 'Failed to retrieve liked IDs' });
  }
});

// 3. Like a song
router.post('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { video_id, title, artist, thumbnail_url, duration, duration_sec } = req.body;

    if (!video_id || !title) {
      return res.status(400).json({ error: 'Song video_id and title are required' });
    }

    // Check if already liked
    const existing = await db.query(
      'SELECT id FROM likes WHERE user_id = $1 AND video_id = $2',
      [userId, video_id]
    );

    if (existing.rows.length > 0) {
      return res.json({ message: 'Song already liked' });
    }

    await db.query(
      `INSERT INTO likes (user_id, video_id, title, artist, thumbnail_url, duration, duration_sec)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        video_id,
        title,
        artist || 'Unknown Artist',
        thumbnail_url || '',
        duration || '3:30',
        duration_sec || 210
      ]
    );

    return res.status(201).json({ message: 'Added to Liked Songs' });

  } catch (err) {
    console.error('Like song error:', err);
    return res.status(500).json({ error: 'Failed to like song' });
  }
});

// 4. Unlike a song
router.delete('/:videoId', async (req, res) => {
  try {
    const userId = req.session.userId;
    const videoId = req.params.videoId;

    await db.query('DELETE FROM likes WHERE user_id = $1 AND video_id = $2', [userId, videoId]);
    return res.json({ message: 'Removed from Liked Songs' });

  } catch (err) {
    console.error('Unlike song error:', err);
    return res.status(500).json({ error: 'Failed to unlike song' });
  }
});

module.exports = router;
