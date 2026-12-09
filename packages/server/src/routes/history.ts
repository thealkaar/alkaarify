import { Router } from 'express'
import { asyncHandler } from '../middleware/errorHandler.js'
import { AuthenticatedRequest } from '../middleware/auth.js'
import { getUserHistory, logHistory, clearHistory } from '../services/history.js'
import { historyQuerySchema } from '@alkaarify/core'

export const historyRouter = Router()

historyRouter.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const query = historyQuerySchema.parse(req.query)
  const data = await getUserHistory(req.user!.id, query)
  res.json(data)
}))

historyRouter.post('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  await logHistory(req.user!.id, req.body)
  res.status(201).json({ message: 'History logged' })
}))

historyRouter.delete('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  await clearHistory(req.user!.id)
  res.json({ message: 'Listening history cleared' })
}))