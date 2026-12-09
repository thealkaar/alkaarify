import { Router } from 'express'
import { z } from 'zod'
import { asyncHandler } from '../middleware/errorHandler.js'
import { AuthenticatedRequest } from '../middleware/auth.js'
import { searchYouTube } from '../services/youtube.js'

export const searchRouter = Router()

const searchQuerySchema = z.object({
  q: z.string().max(200),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  page: z.coerce.number().int().min(1).default(1),
})

searchRouter.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { q, limit, page } = searchQuerySchema.parse(req.query)
  const { tracks, nextPageToken } = await searchYouTube(q, limit)
  res.json({
    query: q,
    count: tracks.length,
    results: tracks,
    page,
    hasMore: !!nextPageToken,
  })
}))