import { prisma } from '../index.js'
import { createPlaylistSchema, updatePlaylistSchema, addSongToPlaylistSchema, type Track } from '@alkaarify/core'
import { NotFoundError } from '../middleware/errorHandler.js'

export async function getUserPlaylists(userId: string) {
  const playlists = await prisma.playlist.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      songs: {
        orderBy: { position: 'asc' },
        take: 1,
        select: { thumbnailUrl: true },
      },
      _count: { select: { songs: true } },
    },
  })

  return playlists.map(pl => ({
    id: pl.id,
    name: pl.name,
    description: pl.description,
    coverImage: pl.coverImage || pl.songs[0]?.thumbnailUrl || null,
    createdAt: pl.createdAt,
    updatedAt: pl.updatedAt,
    songCount: pl._count.songs,
  }))
}

export async function createPlaylist(userId: string, input: { name: string; description?: string }) {
  const validated = createPlaylistSchema.parse(input)

  const playlist = await prisma.playlist.create({
    data: {
      userId,
      name: validated.name,
      description: validated.description || '',
    },
    select: { id: true, name: true, description: true, createdAt: true, updatedAt: true },
  })

  return { ...playlist, songCount: 0, coverImage: null }
}

export async function getPlaylistById(userId: string, playlistId: string) {
  const playlist = await prisma.playlist.findFirst({
    where: { id: playlistId, userId },
    include: {
      songs: {
        orderBy: [{ position: 'asc' }, { addedAt: 'asc' }],
      },
    },
  })

  if (!playlist) {
    throw new NotFoundError('Playlist')
  }

  const songs = playlist.songs.map(song => ({
    id: song.id,
    playlistId: song.playlistId,
    videoId: song.videoId,
    title: song.title,
    artist: song.artist,
    thumbnailUrl: song.thumbnailUrl,
    duration: song.duration,
    durationSec: song.durationSec,
    position: song.position,
    addedAt: song.addedAt,
  }))

  return {
    playlist: {
      id: playlist.id,
      userId: playlist.userId,
      name: playlist.name,
      description: playlist.description,
      coverImage: playlist.coverImage,
      createdAt: playlist.createdAt,
      updatedAt: playlist.updatedAt,
    },
    songs,
  }
}

export async function updatePlaylist(userId: string, playlistId: string, input: { name?: string; description?: string }) {
  const validated = updatePlaylistSchema.parse(input)

  const playlist = await prisma.playlist.findFirst({
    where: { id: playlistId, userId },
    include: {
      songs: {
        select: { id: true },
        take: 1,
      },
    },
  })

  if (!playlist) {
    throw new NotFoundError('Playlist')
  }

  await prisma.playlist.update({
    where: { id: playlistId },
    data: validated,
  })

  return { message: 'Playlist updated successfully' }
}

export async function deletePlaylist(userId: string, playlistId: string) {
  const playlist = await prisma.playlist.findFirst({
    where: { id: playlistId, userId },
  })

  if (!playlist) {
    throw new NotFoundError('Playlist')
  }

  await prisma.playlist.delete({ where: { id: playlistId } })
  return { message: 'Playlist deleted successfully' }
}

export async function addSongToPlaylist(userId: string, playlistId: string, input: Track & { videoId: string }) {
  const validated = addSongToPlaylistSchema.parse(input)

  const playlist = await prisma.playlist.findFirst({
    where: { id: playlistId, userId },
    include: {
      songs: {
        select: { id: true },
        take: 1,
      },
    },
  })

  if (!playlist) {
    throw new NotFoundError('Playlist')
  }

  const maxPosition = await prisma.playlistSong.aggregate({
    where: { playlistId },
    _max: { position: true },
  })

  const nextPosition = (maxPosition._max.position ?? -1) + 1

  const song = await prisma.playlistSong.create({
    data: {
      playlistId,
      videoId: validated.videoId,
      title: validated.title,
      artist: validated.artist,
      thumbnailUrl: validated.thumbnailUrl,
      duration: validated.duration,
      durationSec: validated.durationSec,
      position: nextPosition,
    },
  })

  if (playlist.songs.length === 0 && !playlist.coverImage) {
    await prisma.playlist.update({
      where: { id: playlistId },
      data: { coverImage: validated.thumbnailUrl },
    })
  }

  return {
    id: song.id,
    playlistId: song.playlistId,
    videoId: song.videoId,
    title: song.title,
    artist: song.artist,
    thumbnailUrl: song.thumbnailUrl,
    duration: song.duration,
    durationSec: song.durationSec,
    position: song.position,
    addedAt: song.addedAt,
  }
}

export async function removeSongFromPlaylist(userId: string, playlistId: string, songId: string) {
  const playlist = await prisma.playlist.findFirst({
    where: { id: playlistId, userId },
  })

  if (!playlist) {
    throw new NotFoundError('Playlist')
  }

  const song = await prisma.playlistSong.findFirst({
    where: { id: songId, playlistId },
  })

  if (!song) {
    throw new NotFoundError('Song')
  }

  await prisma.playlistSong.delete({ where: { id: songId } })

  await prisma.playlistSong.updateMany({
    where: { playlistId, position: { gt: song.position } },
    data: { position: { decrement: 1 } },
  })

  return { message: 'Song removed from playlist' }
}

export async function reorderPlaylist(userId: string, playlistId: string, songIds: string[]) {
  const playlist = await prisma.playlist.findFirst({
    where: { id: playlistId, userId },
  })

  if (!playlist) {
    throw new NotFoundError('Playlist')
  }

  await prisma.$transaction(
    songIds.map((songId, index) =>
      prisma.playlistSong.update({
        where: { id: songId, playlistId },
        data: { position: index },
      })
    )
  )

  return { message: 'Playlist reordered successfully' }
}