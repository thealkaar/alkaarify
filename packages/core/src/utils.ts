import type { Track } from './types'
import { REGEX, CURATED_DEMO_TRACKS } from './constants'

export function parseDuration(durationStr: string): { formatted: string; seconds: number } {
  if (!durationStr) return { formatted: '3:30', seconds: 210 }

  if (REGEX.DURATION.test(durationStr)) {
    const [minutes, seconds] = durationStr.split(':').map(Number)
    return { formatted: durationStr, seconds: minutes * 60 + seconds }
  }

  const match = durationStr.match(REGEX.ISO_DURATION)
  if (!match) return { formatted: '3:30', seconds: 210 }

  const hours = parseInt(match[1] || '0', 10)
  const minutes = parseInt(match[2] || '0', 10)
  const seconds = parseInt(match[3] || '0', 10)

  const totalSeconds = hours * 3600 + minutes * 60 + seconds

  let formatted = ''
  if (hours > 0) {
    formatted += `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  } else {
    formatted += `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  return { formatted, seconds: totalSeconds }
}

export function formatTime(seconds: number): string {
  if (!seconds || seconds < 0) return '0:00'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function formatDuration(seconds: number): string {
  return formatTime(seconds)
}

export function cleanSongTitle(rawTitle: string, channelTitle: string): { title: string; artist: string } {
  let cleaned = rawTitle || ''

  cleaned = cleaned
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

  const titleCleaners = [
    /\s*[\(\[\{]?(?:Official\s*(?:Music\s*)?Video|Official\s*Audio|Official\s*Lyric\s*Video|Lyric\s*Video|Lyrics|Visualizer|HD|4K|HQ|Remastered|Audio|Music\s*Video|Full\s*Track|Video)[\)\]\}]?\s*/gi,
    /\s*[\(\[\{]?(?:Performance\s*Video|Live\s*Session|Studio\s*Version)[\)\]\}]?\s*/gi,
    /\s*\|\s*Official\s*Video/gi,
    /^\s*["'](.*)["']\s*$/,
  ]

  for (const regex of titleCleaners) {
    cleaned = cleaned.replace(regex, ' ').trim()
  }

  let artist = channelTitle
    ? channelTitle.replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim()
    : 'Unknown Artist'
  let title = cleaned

  if (cleaned.includes(' - ') || cleaned.includes(' – ')) {
    const parts = cleaned.split(/\s*[-–]\s*/)
    if (parts.length >= 2) {
      artist = parts[0].trim()
      title = parts.slice(1).join(' - ').trim()
    }
  }

  title = title.replace(/^["'«]/, '').replace(/["'»]$/, '').trim()

  return {
    title: title || rawTitle,
    artist: artist || channelTitle || 'Unknown Artist',
  }
}

export function getThumbnailUrl(videoId: string, quality: 'maxres' | 'hq' | 'mq' | 'sd' | 'default' = 'hq'): string {
  return `https://i.ytimg.com/vi/${videoId}/${quality}default.jpg`
}

export function getBestThumbnail(thumbnails: Record<string, { url: string; width: number; height: number }>): string {
  const qualities = ['maxres', 'high', 'medium', 'default'] as const
  for (const q of qualities) {
    if (thumbnails[q]?.url) return thumbnails[q].url
  }
  return ''
}

export function filterCuratedTracks(query: string, limit: number): Track[] {
  if (!query || query.trim() === '') {
    return CURATED_DEMO_TRACKS.slice(0, limit)
  }

  const q = query.toLowerCase().trim()
  const matched = CURATED_DEMO_TRACKS.filter(track =>
    track.title.toLowerCase().includes(q) ||
    track.artist.toLowerCase().includes(q)
  )

  if (matched.length > 0) {
    return matched.slice(0, limit)
  }

  return CURATED_DEMO_TRACKS.slice(0, limit)
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function classNames(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length - 1) + '…'
}

export function isValidYouTubeId(id: string): boolean {
  return REGEX.YOUTUBE_VIDEO_ID.test(id)
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function retry<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  return fn().catch(err => {
    if (retries <= 0) throw err
    return sleep(delay).then(() => retry(fn, retries - 1, delay * 2))
  })
}