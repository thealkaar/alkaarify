import { prisma } from '../index.js'
import { trackSchema, historyQuerySchema, type Track, type HistoryQuery } from '@alkaarify/core'

export async function getUserHistory(userId: string, query: HistoryQuery) {
  const validated = historyQuerySchema.parse(query)
  const { limit = 30, page = 1 } = validated

  const [history, total] = await Promise.all([
    prisma.history.findMany({
      where: { userId },
      orderBy: { playedAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
    }),
    prisma.history.count({ where: { userId } }),
  ])

  return {
    history: history.map(entry => ({
      id: entry.id,
      videoId: entry.videoId,
      title: entry.title,
      artist: entry.artist,
      thumbnailUrl: entry.thumbnailUrl,
      duration: entry.duration,
      durationSec: entry.durationSec,
      playedAt: entry.playedAt,
    })),
    total,
    page,
    pageSize: limit,
    hasMore: page * limit < total,
  }
}

export async function logHistory(userId: string, track: Track) {
  const validated = trackSchema.parse(track)

  await prisma.history.create({
    data: {
      userId,
      videoId: validated.videoId,
      title: validated.title,
      artist: validated.artist,
      thumbnailUrl: validated.thumbnailUrl,
      duration: validated.duration,
      durationSec: validated.durationSec,
    },
  })

  const historyCount = await prisma.history.count({ where: { userId } })
  if (historyCount > 500) {
    const oldestEntries = await prisma.history.findMany({
      where: { userId },
      orderBy: { playedAt: 'asc' },
      take: historyCount - 500,
      select: { id: true },
    })
    await prisma.history.deleteMany({
      where: { id: { in: oldestEntries.map(e => e.id) } },
    })
  }
}

export async function clearHistory(userId: string) {
  await prisma.history.deleteMany({ where: { userId } })
  return { message: 'Listening history cleared' }
}