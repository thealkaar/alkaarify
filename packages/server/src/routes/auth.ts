import { Router } from 'express'
import { z } from 'zod'
import { asyncHandler } from '../middleware/errorHandler.js'
import { AuthenticatedRequest } from '../middleware/auth.js'
import { registerUser, loginUser, logoutUser, refreshAccessToken, getSecurityQuestion, resetPassword, getCurrentUser } from '../services/auth.js'

export const authRouter = Router()

const refreshBodySchema = z.object({
  refresh_token: z.string().min(1),
})

const forgotQuestionQuerySchema = z.object({
  username: z.string().min(3).max(30),
})

authRouter.post('/register', asyncHandler(async (req, res) => {
  const user = await registerUser(req.body)
  const tokens = await loginUser({ username: req.body.username, password: req.body.password })
  res.status(201).json({
    message: 'Account created successfully',
    user,
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  })
}))

authRouter.post('/login', asyncHandler(async (req, res) => {
  const result = await loginUser(req.body)
  res.json({
    message: 'Logged in successfully',
    user: result.user,
    access_token: result.accessToken,
    refresh_token: result.refreshToken,
  })
}))

authRouter.post('/logout', asyncHandler(async (req: AuthenticatedRequest, res) => {
  if (req.user) {
    await logoutUser(req.user.id)
  }
  res.json({ message: 'Logged out successfully' })
}))

authRouter.post('/refresh', asyncHandler(async (req, res) => {
  const { refresh_token } = refreshBodySchema.parse(req.body)
  const tokens = await refreshAccessToken(refresh_token)
  res.json({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  })
}))

authRouter.get('/me', asyncHandler(async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.json({ user: null })
    return
  }
  const user = await getCurrentUser(req.user.id)
  res.json({ user })
}))

authRouter.get('/forgot-password/question', asyncHandler(async (req, res) => {
  const { username } = forgotQuestionQuerySchema.parse(req.query)
  const result = await getSecurityQuestion(username)
  res.json(result)
}))

authRouter.post('/forgot-password/reset', asyncHandler(async (req, res) => {
  await resetPassword(req.body)
  res.json({ message: 'Password reset successful! You can now log in with your new password.' })
}))