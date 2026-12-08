const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// 1. Get user listening history
router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const limit = parseInt(req.query.limit, 10) || 30;

    const result = await db.query(
      `SELECT id, video_id, title, artist, thumbnail_url, duration, duration_sec, played_at
       FROM history
       WHERE user_id = $1
       ORDER BY played_at DESC, id DESC
       LIMIT $2`,
      [userId, limit]
    );

    return res.json({ history: result.rows });
  } catch (err) {
    console.error('Get history error:', err);
    return res.status(500).json({ error: 'Failed to retrieve listening history' });
  }
});

// 2. Log a played song
router.post('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { video_id, title, artist, thumbnail_url, duration, duration_sec } = req.body;

    if (!video_id || !title) {
      return res.status(400).json({ error: 'Song video_id and title are required' });
    }

    // Insert into history
    await db.query(
      `INSERT INTO history (user_id, video_id, title, artist, thumbnail_url, duration, duration_sec, played_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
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

    return res.status(201).json({ message: 'History logged' });
  } catch (err) {
    console.error('Log history error:', err);
    return res.status(500).json({ error: 'Failed to record history' });
  }
});

// 3. Clear listening history
router.delete('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    await db.query('DELETE FROM history WHERE user_id = $1', [userId]);
    return res.json({ message: 'Listening history cleared' });
  } catch (err) {
    console.error('Clear history error:', err);
    return res.status(500).json({ error: 'Failed to clear history' });
  }
});

module.exports = router;
