const express = require('express');
const { searchYouTube } = require('../services/youtube');

const router = express.Router();

// GET /api/search?q=
router.get('/', async (req, res) => {
  try {
    const query = req.query.q || '';
    const limit = parseInt(req.query.limit, 10) || 20;

    const songs = await searchYouTube(query, limit);

    return res.json({
      query,
      count: songs.length,
      results: songs
    });

  } catch (err) {
    console.error('Search route error:', err);
    return res.status(500).json({ error: 'Search failed. Please try again.' });
  }
});

module.exports = router;
