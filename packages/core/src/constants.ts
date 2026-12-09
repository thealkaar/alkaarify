export const APP_NAME = 'Alkaarify'
export const APP_VERSION = '2.0.0'

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'ak_auth_token',
  REFRESH_TOKEN: 'ak_refresh_token',
  USER: 'ak_user',
  SETTINGS: 'ak_settings',
  QUEUE: 'ak_queue',
  PLAYER_STATE: 'ak_player_state',
  THEME: 'ak_theme',
  VOLUME: 'ak_volume',
  RECENT_SEARCHES: 'ak_recent_searches',
} as const

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    ME: '/api/auth/me',
    REFRESH: '/api/auth/refresh',
    FORGOT_QUESTION: '/api/auth/forgot-password/question',
    FORGOT_RESET: '/api/auth/forgot-password/reset',
  },
  SEARCH: '/api/search',
  PLAYLISTS: '/api/playlists',
  LIKES: '/api/likes',
  HISTORY: '/api/history',
  HEALTH: '/api/health',
} as const

export const YOUTUBE_DEFAULTS = {
  EMBED_URL: 'https://www.youtube.com/embed/',
  WATCH_URL: 'https://www.youtube.com/watch?v=',
  THUMBNAIL_BASE: 'https://i.ytimg.com/vi/',
  THUMBNAIL_QUALITIES: ['maxresdefault', 'hqdefault', 'mqdefault', 'sddefault', 'default'] as const,
  IFRAME_API_URL: 'https://www.youtube.com/iframe_api',
} as const

export const PLAYER_DEFAULTS = {
  VOLUME: 80,
  SEEK_INTERVAL: 10,
  VOLUME_STEP: 10,
  PRELOAD_NEXT: true,
  CROSSFADE_DURATION: 3,
  BUFFER_THRESHOLD: 2,
} as const

export const UI_DEFAULTS = {
  SEARCH_DEBOUNCE: 350,
  TOAST_DURATION: 4000,
  ANIMATION_DURATION: 200,
  SKELETON_COUNT: 6,
  GRID_BREAKPOINTS: {
    mobile: 2,
    tablet: 3,
    desktop: 4,
    wide: 6,
  },
} as const

export const LIMITS = {
  USERNAME_MIN: 3,
  USERNAME_MAX: 30,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 128,
  PLAYLIST_NAME_MAX: 100,
  PLAYLIST_DESC_MAX: 500,
  SEARCH_QUERY_MAX: 200,
  SEARCH_LIMIT_MAX: 100,
  HISTORY_LIMIT_MAX: 100,
  RECENT_SEARCHES_MAX: 10,
} as const

export const REGEX = {
  USERNAME: /^[a-zA-Z0-9_-]+$/,
  DURATION: /^\d+:\d{2}$/,
  YOUTUBE_VIDEO_ID: /^[a-zA-Z0-9_-]{11}$/,
  ISO_DURATION: /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
} as const

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_REQUIRED: 'AUTHENTICATION_REQUIRED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  USERNAME_TAKEN: 'USERNAME_TAKEN',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  PLAYLIST_NOT_FOUND: 'PLAYLIST_NOT_FOUND',
  SONG_NOT_FOUND: 'SONG_NOT_FOUND',
  ALREADY_LIKED: 'ALREADY_LIKED',
  NOT_LIKED: 'NOT_LIKED',
  SEARCH_FAILED: 'SEARCH_FAILED',
  YOUTUBE_QUOTA_EXCEEDED: 'YOUTUBE_QUOTA_EXCEEDED',
  PLAYBACK_ERROR: 'PLAYBACK_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const

export const GENRE_CATEGORIES = [
  { id: 'pop', name: 'Pop Hits', query: 'Top Pop Hits 2026', gradient: 'from-pink-600 to-rose-900', accent: '#f43f5e' },
  { id: 'hiphop', name: 'Hip-Hop & Rap', query: 'Hip Hop Rap Hits', gradient: 'from-amber-600 to-yellow-900', accent: '#f59e0b' },
  { id: 'electronic', name: 'Dance & EDM', query: 'Electronic Dance Music EDM', gradient: 'from-indigo-600 to-blue-900', accent: '#6366f1' },
  { id: 'rock', name: 'Rock Classics', query: 'Rock Classics Rock Anthems', gradient: 'from-red-600 to-amber-950', accent: '#ef4444' },
  { id: 'lofi', name: 'Lo-Fi Chill Beats', query: 'Lofi Chill Beats Study', gradient: 'from-emerald-600 to-teal-950', accent: '#10b981' },
  { id: 'chill', name: 'Acoustic & Chill', query: 'Acoustic Chill Coffeehouse', gradient: 'from-sky-600 to-slate-900', accent: '#0ea5e9' },
  { id: 'classical', name: 'Neo-Classical', query: 'Classical Piano Orchestral', gradient: 'from-purple-600 to-indigo-950', accent: '#a855f7' },
  { id: 'ambient', name: 'Ambient & Space', query: 'Deep Ambient Synthwave', gradient: 'from-cyan-600 to-blue-950', accent: '#06b6d4' },
  { id: 'rnb', name: 'R&B & Soul', query: 'Modern R&B Soul Hits', gradient: 'from-fuchsia-600 to-pink-950', accent: '#d946ef' },
  { id: 'indie', name: 'Indie & Alt', query: 'Indie Alternative Rock', gradient: 'from-teal-600 to-emerald-950', accent: '#14b8a6' },
  { id: 'jazz', name: 'Smooth Jazz', query: 'Smooth Jazz Instrumental', gradient: 'from-orange-600 to-amber-950', accent: '#f97316' },
  { id: 'workout', name: 'Workout Energy', query: 'Workout Motivation High Energy EDM', gradient: 'from-rose-600 to-red-950', accent: '#e11d48' },
] as const

export const CURATED_DEMO_TRACKS = [
  {
    videoId: 'fJ9rUzIMcZQ',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    duration: '5:55',
    durationSec: 355,
  },
  {
    videoId: '4NRXx6U8ABQ',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    thumbnailUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    duration: '3:20',
    durationSec: 200,
  },
  {
    videoId: '5NV6Rdv1a3I',
    title: 'Get Lucky',
    artist: 'Daft Punk ft. Pharrell Williams',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    duration: '4:08',
    durationSec: 248,
  },
  {
    videoId: 'dyRsYk0LyA8',
    title: 'bad guy',
    artist: 'Billie Eilish',
    thumbnailUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80',
    duration: '3:14',
    durationSec: 194,
  },
  {
    videoId: '1G4isv_Fylg',
    title: 'Paradise',
    artist: 'Coldplay',
    thumbnailUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&auto=format&fit=crop&q=80',
    duration: '4:38',
    durationSec: 278,
  },
  {
    videoId: 'hT_nvWreIhg',
    title: 'Counting Stars',
    artist: 'OneRepublic',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&auto=format&fit=crop&q=80',
    duration: '4:17',
    durationSec: 257,
  },
  {
    videoId: '09R8_2nJtjg',
    title: 'Sugar',
    artist: 'Maroon 5',
    thumbnailUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=80',
    duration: '3:55',
    durationSec: 235,
  },
  {
    videoId: 'kXYiU_JCYtU',
    title: 'Numb',
    artist: 'Linkin Park',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
    duration: '3:07',
    durationSec: 187,
  },
  {
    videoId: 'RgKAFK5djSk',
    title: 'See You Again',
    artist: 'Wiz Khalifa ft. Charlie Puth',
    thumbnailUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=600&auto=format&fit=crop&q=80',
    duration: '3:49',
    durationSec: 229,
  },
  {
    videoId: 'JGwWNGJdvx8',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    thumbnailUrl: 'https://images.unsplash.com/photo-1520523839898-50712825e3a7?w=600&auto=format&fit=crop&q=80',
    duration: '3:53',
    durationSec: 233,
  },
  {
    videoId: '2Vv-BfVoq4g',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    thumbnailUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=600&auto=format&fit=crop&q=80',
    duration: '4:23',
    durationSec: 263,
  },
  {
    videoId: 'nfWlot6h_JM',
    title: 'Shake It Off',
    artist: 'Taylor Swift',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    duration: '3:39',
    durationSec: 219,
  },
  {
    videoId: 'CevxZvSJLk8',
    title: 'Roar',
    artist: 'Katy Perry',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    duration: '3:42',
    durationSec: 222,
  },
  {
    videoId: 'OPf0YbXqDm0',
    title: 'Uptown Funk',
    artist: 'Mark Ronson ft. Bruno Mars',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600&auto=format&fit=crop&q=80',
    duration: '4:30',
    durationSec: 270,
  },
  {
    videoId: 'YQHsXMglC9A',
    title: 'Hello',
    artist: 'Adele',
    thumbnailUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&auto=format&fit=crop&q=80',
    duration: '4:55',
    durationSec: 295,
  },
] as const