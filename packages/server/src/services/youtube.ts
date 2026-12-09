import axios from 'axios'
import { trackSchema, type Track } from '@alkaarify/core'
import { CURATED_DEMO_TRACKS, parseDuration, cleanSongTitle } from '@alkaarify/core'

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3'

export interface YouTubeSearchParams {
  query: string
  limit?: number
  pageToken?: string
}

export interface YouTubeVideo {
  id: { videoId: string }
  snippet: {
    title: string
    channelTitle: string
    thumbnails: Record<string, { url: string; width: number; height: number }>
    publishedAt: string
  }
  contentDetails: {
    duration: string
  }
}

export async function searchYouTube(
  query: string,
  limit: number = 20,
  pageToken?: string
): Promise<{ tracks: Track[]; nextPageToken?: string }> {
  const apiKey = process.env.YOUTUBE_API_KEY

  if (!apiKey) {
    return { tracks: filterCuratedTracks(query, limit) }
  }

  try {
    const searchResponse = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: 'snippet',
        maxResults: Math.min(limit + 5, 50),
        q: `${query} music`,
        type: 'video',
        videoEmbeddable: 'true',
        videoCategoryId: '10',
        videoDuration: 'medium',
        key: apiKey,
        pageToken,
      },
      timeout: 10000,
    })

    const items = searchResponse.data.items || []
    if (items.length === 0) {
      return { tracks: filterCuratedTracks(query, limit) }
    }

    const videoIds = items.map((item: YouTubeVideo) => item.id.videoId).filter(Boolean).join(',')

    const detailsResponse = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
      params: {
        part: 'contentDetails,snippet',
        id: videoIds,
        key: apiKey,
      },
      timeout: 10000,
    })

    const detailsMap = new Map()
    for (const video of detailsResponse.data.items || []) {
      detailsMap.set(video.id, video)
    }

    const tracks: Track[] = []
    for (const item of items) {
      const videoId = item.id.videoId
      const details = detailsMap.get(videoId)
      const snippet = item.snippet

      const durationInfo = details ? parseDuration(details.contentDetails.duration) : { formatted: '3:30', seconds: 210 }

      if (durationInfo.seconds < 30 || durationInfo.seconds > 3600) continue

      const { title, artist } = cleanSongTitle(snippet.title, snippet.channelTitle)

      const thumbnailUrl = getBestThumbnail(snippet.thumbnails) ||
        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`

      const track = trackSchema.parse({
        videoId,
        title,
        artist,
        thumbnailUrl,
        duration: durationInfo.formatted,
        durationSec: durationInfo.seconds,
      })

      tracks.push(track)
      if (tracks.length >= limit) break
    }

    return {
      tracks,
      nextPageToken: searchResponse.data.nextPageToken,
    }
  } catch (error) {
    console.warn('YouTube API error, falling back to curated tracks:', error)
    return { tracks: filterCuratedTracks(query, limit) }
  }
}

function filterCuratedTracks(query: string, limit: number): Track[] {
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

function getBestThumbnail(thumbnails: Record<string, { url: string; width: number; height: number }>): string {
  const qualities = ['maxres', 'high', 'medium', 'default'] as const
  for (const q of qualities) {
    if (thumbnails[q]?.url) return thumbnails[q].url
  }
  return ''
}

export async function getVideoDetails(videoId: string): Promise<Track | null> {
  const apiKey = process.env.YOUTUBE_API_KEY

  if (!apiKey) {
    const track = CURATED_DEMO_TRACKS.find(t => t.videoId === videoId)
    return track || null
  }

  try {
    const response = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
      params: {
        part: 'snippet,contentDetails',
        id: videoId,
        key: apiKey,
      },
      timeout: 5000,
    })

    const video = response.data.items?.[0]
    if (!video) return null

    const durationInfo = parseDuration(video.contentDetails.duration)
    const { title, artist } = cleanSongTitle(video.snippet.title, video.snippet.channelTitle)

    return trackSchema.parse({
      videoId,
      title,
      artist,
      thumbnailUrl: getBestThumbnail(video.snippet.thumbnails) || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      duration: durationInfo.formatted,
      durationSec: durationInfo.seconds,
    })
  } catch (error) {
    console.error('Error fetching video details:', error)
    return null
  }
}