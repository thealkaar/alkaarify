import { Router } from 'express'
import { z } from 'zod'
import { asyncHandler } from '../middleware/errorHandler.js'
import { AuthenticatedRequest } from '../middleware/auth.js'
import {
  getUserPlaylists,
  createPlaylist,
  getPlaylistById,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  reorderPlaylist,
} from '../services/playlist.js'

export const playlistsRouter = Router()

const reorderSchema = z.object({
  songIds: z.array(z.string().uuid()).min(1),
})

const uuidParamSchema = z.object({
  id: z.string().uuid(),
})

const songParamSchema = z.object({
  songId: z.string().uuid(),
})

playlistsRouter.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const playlists = await getUserPlaylists(req.user!.id)
  res.json({ playlists })
}))

playlistsRouter.post('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const playlist = await createPlaylist(req.user!.id, req.body)
  res.status(201).json({ message: 'Playlist created', playlist })
}))

playlistsRouter.get('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = uuidParamSchema.parse(req.params)
  const data = await getPlaylistById(req.user!.id, id)
  res.json(data)
}))

playlistsRouter.patch('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = uuidParamSchema.parse(req.params)
  await updatePlaylist(req.user!.id, id, req.body)
  res.json({ message: 'Playlist updated successfully' })
}))

playlistsRouter.delete('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = uuidParamSchema.parse(req.params)
  await deletePlaylist(req.user!.id, id)
  res.json({ message: 'Playlist deleted successfully' })
}))

playlistsRouter.post('/:id/songs', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = uuidParamSchema.parse(req.params)
  const song = await addSongToPlaylist(req.user!.id, id, req.body)
  res.status(201).json({ message: 'Song added to playlist', song })
}))

playlistsRouter.delete('/:id/songs/:songId', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = uuidParamSchema.parse(req.params)
  const { songId } = songParamSchema.parse(req.params)
  await removeSongFromPlaylist(req.user!.id, id, songId)
  res.json({ message: 'Song removed from playlist' })
}))

playlistsRouter.put('/:id/reorder', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = uuidParamSchema.parse(req.params)
  const { songIds } = reorderSchema.parse(req.body)
  await reorderPlaylist(req.user!.id, id, songIds)
  res.json({ message: 'Playlist reordered successfully' })
}))