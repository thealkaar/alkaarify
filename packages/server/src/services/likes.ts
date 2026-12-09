import { prisma } from '../index.js'
import { trackSchema, ERROR_CODES, HTTP_STATUS, type Track } from '@alkaarify/core'
import { AppError, NotFoundError } from '../middleware/errorHandler.js'

export async function getUserLikes(userId: string) {
  const likes = await prisma.like.findMany({
    where: { userId },
    orderBy: { likedAt: 'desc' },
  })

  return likes.map(like => ({
    id: like.id,
    videoId: like.videoId,
    title: like.title,
    artist: like.artist,
    thumbnailUrl: like.thumbnailUrl,
    duration: like.duration,
    durationSec: like.durationSec,
    likedAt: like.likedAt,
  }))
}

export async function getLikedVideoIds(userId: string): Promise<string[]> {
  const likes = await prisma.like.findMany({
    where: { userId },
    select: { videoId: true },
  })
  return likes.map(l => l.videoId)
}

export async function likeSong(userId: string, track: Track) {
  const validated = trackSchema.parse(track)

  const existing = await prisma.like.findUnique({
    where: { userId_videoId: { userId, videoId: validated.videoId } },
  })

  if (existing) {
    throw new AppError('Song already liked', ERROR_CODES.ALREADY_LIKED, HTTP_STATUS.CONFLICT)
  }

  await prisma.like.create({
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

  return { message: 'Added to Liked Songs' }
}

export async function unlikeSong(userId: string, videoId: string) {
  const like = await prisma.like.findUnique({
    where: { userId_videoId: { userId, videoId } },
  })

  if (!like) {
    throw new NotFoundError('Like')
  }

  await prisma.like.delete({ where: { id: like.id } })
  return { message: 'Removed from Liked Songs' }
}

export async function isSongLiked(userId: string, videoId: string): Promise<boolean> {
  const like = await prisma.like.findUnique({
    where: { userId_videoId: { userId, videoId } },
  })
  return !!like
}