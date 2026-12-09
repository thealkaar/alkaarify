import { Router } from 'express'
import { z } from 'zod'
import { asyncHandler } from '../middleware/errorHandler.js'
import { AuthenticatedRequest } from '../middleware/auth.js'
import { getUserLikes, getLikedVideoIds, likeSong, unlikeSong } from '../services/likes.js'

export const likesRouter = Router()

const videoIdParamSchema = z.object({
  videoId: z.string().min(1),
})

likesRouter.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const likes = await getUserLikes(req.user!.id)
  res.json({ likes })
}))

likesRouter.get('/ids', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const ids = await getLikedVideoIds(req.user!.id)
  res.json({ likedVideoIds: ids })
}))

likesRouter.post('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  await likeSong(req.user!.id, req.body)
  res.status(201).json({ message: 'Added to Liked Songs' })
}))

likesRouter.delete('/:videoId', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { videoId } = videoIdParamSchema.parse(req.params)
  await unlikeSong(req.user!.id, videoId)
  res.json({ message: 'Removed from Liked Songs' })
}))