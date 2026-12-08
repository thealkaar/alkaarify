const axios = require('axios');

// Regex patterns to clean YouTube titles
const TITLE_CLEANERS = [
  /\s*[\(\[\{]?(?:Official\s*(?:Music\s*)?Video|Official\s*Audio|Official\s*Lyric\s*Video|Lyric\s*Video|Lyrics|Visualizer|HD|4K|HQ|Remastered|Audio|Music\s*Video|Full\s*Track|Video)[\)\]\}]?\s*/gi,
  /\s*[\(\[\{]?(?:Performance\s*Video|Live\s*Session|Studio\s*Version)[\)\]\}]?\s*/gi,
  /\s*\|\s*Official\s*Video/gi,
  /^\s*["'](.*)["']\s*$/
];

// ISO 8601 Duration Parser (e.g., PT3M45S -> { formatted: "3:45", seconds: 225 })
function parseDuration(durationStr) {
  if (!durationStr) return { formatted: '3:30', seconds: 210 };
  
  const match = durationStr.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return { formatted: '3:30', seconds: 210 };

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  let formatted = '';
  if (hours > 0) {
    formatted += `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  } else {
    formatted += `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  return { formatted, seconds: totalSeconds };
}

// Clean title and split into { title, artist }
function cleanSongMetadata(rawTitle, channelTitle) {
  let cleaned = rawTitle || '';

  // Decode common HTML entities
  cleaned = cleaned
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

  for (const regex of TITLE_CLEANERS) {
    cleaned = cleaned.replace(regex, ' ').trim();
  }

  let artist = channelTitle ? channelTitle.replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim() : 'Unknown Artist';
  let title = cleaned;

  // If format is "Artist - Title" or "Artist – Title"
  if (cleaned.includes(' - ') || cleaned.includes(' – ')) {
    const parts = cleaned.split(/\s*[-–]\s*/);
    if (parts.length >= 2) {
      artist = parts[0].trim();
      title = parts.slice(1).join(' - ').trim();
    }
  }

  // Remove trailing quotes or brackets
  title = title.replace(/^["'«]/, '').replace(/["'»]$/, '').trim();

  return {
    title: title || rawTitle,
    artist: artist || channelTitle || 'Alkaarify Artist'
  };
}

// Curated fallback songs for offline/no-quota scenarios with real playable YouTube video IDs
const CURATED_DEMO_SONGS = [
  {
    videoId: 'fJ9rUzIMcZQ',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    duration: '5:55',
    durationSec: 355
  },
  {
    videoId: '4NRXx6U8ABQ',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    thumbnailUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    duration: '3:20',
    durationSec: 200
  },
  {
    videoId: '5NV6Rdv1a3I',
    title: 'Get Lucky',
    artist: 'Daft Punk ft. Pharrell Williams',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    duration: '4:08',
    durationSec: 248
  },
  {
    videoId: 'dyRsYk0LyA8',
    title: 'bad guy',
    artist: 'Billie Eilish',
    thumbnailUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80',
    duration: '3:14',
    durationSec: 194
  },
  {
    videoId: '1G4isv_Fylg',
    title: 'Paradise',
    artist: 'Coldplay',
    thumbnailUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&auto=format&fit=crop&q=80',
    duration: '4:38',
    durationSec: 278
  },
  {
    videoId: 'hT_nvWreIhg',
    title: 'Counting Stars',
    artist: 'OneRepublic',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&auto=format&fit=crop&q=80',
    duration: '4:17',
    durationSec: 257
  },
  {
    videoId: '09R8_2nJtjg',
    title: 'Sugar',
    artist: 'Maroon 5',
    thumbnailUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=80',
    duration: '3:55',
    durationSec: 235
  },
  {
    videoId: 'kXYiU_JCYtU',
    title: 'Numb',
    artist: 'Linkin Park',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
    duration: '3:07',
    durationSec: 187
  },
  {
    videoId: 'RgKAFK5djSk',
    title: 'See You Again',
    artist: 'Wiz Khalifa ft. Charlie Puth',
    thumbnailUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=600&auto=format&fit=crop&q=80',
    duration: '3:49',
    durationSec: 229
  },
  {
    videoId: 'JGwWNGJdvx8',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    thumbnailUrl: 'https://images.unsplash.com/photo-1520523839898-50712825e3a7?w=600&auto=format&fit=crop&q=80',
    duration: '3:53',
    durationSec: 233
  },
  {
    videoId: '2Vv-BfVoq4g',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    thumbnailUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=600&auto=format&fit=crop&q=80',
    duration: '4:23',
    durationSec: 263
  },
  {
    videoId: 'nfWlot6h_JM',
    title: 'Shake It Off',
    artist: 'Taylor Swift',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    duration: '3:39',
    durationSec: 219
  },
  {
    videoId: 'CevxZvSJLk8',
    title: 'Roar',
    artist: 'Katy Perry',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    duration: '3:42',
    durationSec: 222
  },
  {
    videoId: 'OPf0YbXqDm0',
    title: 'Uptown Funk',
    artist: 'Mark Ronson ft. Bruno Mars',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600&auto=format&fit=crop&q=80',
    duration: '4:30',
    durationSec: 270
  },
  {
    videoId: 'YQHsXMglC9A',
    title: 'Hello',
    artist: 'Adele',
    thumbnailUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&auto=format&fit=crop&q=80',
    duration: '4:55',
    durationSec: 295
  }
];

// Main search proxy function
async function searchYouTube(query, limit = 20) {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    console.log('ℹ️ No YOUTUBE_API_KEY detected. Returning curated demo catalog for query:', query);
    return filterCuratedSongs(query, limit);
  }

  try {
    // 1. Search YouTube Data API v3
    const searchResponse = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        maxResults: Math.min(limit + 5, 25),
        q: query + ' music',
        type: 'video',
        videoEmbeddable: 'true',
        videoCategoryId: '10', // Music category
        key: apiKey
      },
      timeout: 8000
    });

    let items = searchResponse.data.items || [];

    // If Music category search returned too few results, fallback to general video search
    if (items.length === 0) {
      const fallbackSearch = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          maxResults: limit,
          q: query,
          type: 'video',
          videoEmbeddable: 'true',
          key: apiKey
        },
        timeout: 8000
      });
      items = fallbackSearch.data.items || [];
    }

    if (items.length === 0) {
      return filterCuratedSongs(query, limit);
    }

    const videoIds = items.map(item => item.id.videoId).filter(Boolean).join(',');

    // 2. Fetch video details for duration and high-res thumbnails
    const detailsResponse = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: {
        part: 'contentDetails,snippet',
        id: videoIds,
        key: apiKey
      },
      timeout: 8000
    });

    const detailsMap = {};
    for (const vid of detailsResponse.data.items || []) {
      detailsMap[vid.id] = vid;
    }

    // 3. Format and clean results
    const results = [];
    for (const item of items) {
      const vidId = item.id.videoId;
      const details = detailsMap[vidId];
      const snippet = item.snippet;

      const durationInfo = details ? parseDuration(details.contentDetails.duration) : { formatted: '3:30', seconds: 210 };

      // Heuristic: filter out shorts (< 20s) or extremely long videos (> 20m) unless explicitly requested
      if (durationInfo.seconds > 0 && (durationInfo.seconds < 25 || durationInfo.seconds > 1200)) {
        continue;
      }

      const { title, artist } = cleanSongMetadata(snippet.title, snippet.channelTitle);
      
      const thumbnailUrl = 
        snippet.thumbnails?.maxres?.url ||
        snippet.thumbnails?.high?.url ||
        snippet.thumbnails?.medium?.url ||
        snippet.thumbnails?.default?.url ||
        `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg`;

      results.push({
        videoId: vidId,
        title,
        artist,
        thumbnailUrl,
        duration: durationInfo.formatted,
        durationSec: durationInfo.seconds,
        channelTitle: snippet.channelTitle
      });

      if (results.length >= limit) break;
    }

    return results.length > 0 ? results : filterCuratedSongs(query, limit);

  } catch (error) {
    console.warn('⚠️ YouTube API request failed (' + (error.response?.data?.error?.message || error.message) + '). Serving curated catalog.');
    return filterCuratedSongs(query, limit);
  }
}

function filterCuratedSongs(query, limit) {
  if (!query || query.trim() === '') {
    return CURATED_DEMO_SONGS.slice(0, limit);
  }

  const q = query.toLowerCase().trim();
  const matched = CURATED_DEMO_SONGS.filter(s => 
    s.title.toLowerCase().includes(q) || 
    s.artist.toLowerCase().includes(q)
  );

  if (matched.length > 0) {
    return matched.slice(0, limit);
  }

  // Return full list if no match found so the user still gets songs
  return CURATED_DEMO_SONGS.slice(0, limit);
}

module.exports = {
  searchYouTube,
  cleanSongMetadata,
  parseDuration,
  CURATED_DEMO_SONGS
};
