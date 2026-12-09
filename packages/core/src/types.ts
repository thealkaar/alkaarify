export interface Track {
  videoId: string
  title: string
  artist: string
  thumbnailUrl?: string
  duration: string
  durationSec: number
  album?: string
  genre?: string
  year?: number
  isrc?: string
  explicit?: boolean
}

export interface User {
  id: string
  username: string
  email?: string
  createdAt: Date
  updatedAt: Date
}

export interface Playlist {
  id: string
  userId: string
  name: string
  description: string
  coverImage?: string
  createdAt: Date
  updatedAt: Date
  songCount: number
}

export interface PlaylistSong {
  id: string
  playlistId: string
  track: Track
  position: number
  addedAt: Date
}

export interface LikedSong {
  id: string
  userId: string
  track: Track
  likedAt: Date
}

export interface HistoryEntry {
  id: string
  userId: string
  track: Track
  playedAt: Date
}

export type RepeatMode = 'off' | 'all' | 'one'

export interface PlayerState {
  queue: Track[]
  currentIndex: number
  history: Track[]
  status: 'playing' | 'paused' | 'buffering' | 'ended'
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  repeat: RepeatMode
  shuffle: boolean
}

export interface QueueState {
  queue: Track[]
  currentIndex: number
  history: Track[]
}

export interface SearchResult {
  query: string
  tracks: Track[]
  totalResults: number
  page: number
  hasMore: boolean
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export type ViewMode = 'grid' | 'list'

export type Theme = 'light' | 'dark' | 'system'

export interface AppSettings {
  theme: Theme
  volume: number
  autoplay: boolean
  crossfade: boolean
  equalizerEnabled: boolean
  notificationsEnabled: boolean
  keyboardShortcutsEnabled: boolean
}

export interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
  meta?: boolean
  action: string
  description: string
}

export const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  { key: ' ', action: 'togglePlay', description: 'Play/Pause' },
  { key: 'ArrowRight', action: 'seekForward', description: 'Seek forward 10s' },
  { key: 'ArrowLeft', action: 'seekBackward', description: 'Seek backward 10s' },
  { key: 'ArrowUp', ctrl: true, action: 'volumeUp', description: 'Volume up' },
  { key: 'ArrowDown', ctrl: true, action: 'volumeDown', description: 'Volume down' },
  { key: 'm', action: 'toggleMute', description: 'Mute/Unmute' },
  { key: 'n', action: 'next', description: 'Next track' },
  { key: 'p', action: 'previous', description: 'Previous track' },
  { key: 's', action: 'toggleShuffle', description: 'Toggle shuffle' },
  { key: 'r', action: 'toggleRepeat', description: 'Toggle repeat' },
  { key: 'q', action: 'toggleQueue', description: 'Toggle queue drawer' },
  { key: 'l', action: 'toggleLike', description: 'Like/Unlike current track' },
  { key: '/', action: 'focusSearch', description: 'Focus search' },
  { key: 'Escape', action: 'closeModals', description: 'Close modals/drawers' },
]