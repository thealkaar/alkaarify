import { z } from 'zod'

export const trackSchema = z.object({
  videoId: z.string().min(1),
  title: z.string().min(1).max(500),
  artist: z.string().min(1).max(200),
  thumbnailUrl: z.string().url().optional(),
  duration: z.string().regex(/^\d+:\d{2}$/),
  durationSec: z.number().int().positive(),
  album: z.string().max(200).optional(),
  genre: z.string().max(100).optional(),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  isrc: z.string().length(12).optional(),
  explicit: z.boolean().optional(),
})

export const userSchema = z.object({
  id: z.string().uuid(),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/),
  email: z.string().email().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const playlistSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).default(''),
  coverImage: z.string().url().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  songCount: z.number().int().nonnegative(),
})

export const playlistSongSchema = z.object({
  id: z.string().uuid(),
  playlistId: z.string().uuid(),
  track: trackSchema,
  position: z.number().int().nonnegative(),
  addedAt: z.date(),
})

export const likedSongSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  track: trackSchema,
  likedAt: z.date(),
})

export const historyEntrySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  track: trackSchema,
  playedAt: z.date(),
})

export const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/),
  password: z.string().min(8).max(128),
  securityQuestion: z.string().min(5).max(200),
  securityAnswer: z.string().min(1).max(200),
})

export const loginSchema = z.object({
  username: z.string().min(3).max(30),
  password: z.string().min(1).max(128),
})

export const forgotPasswordQuestionSchema = z.object({
  username: z.string().min(3).max(30),
})

export const resetPasswordSchema = z.object({
  username: z.string().min(3).max(30),
  securityAnswer: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(128),
})

export const createPlaylistSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
})

export const updatePlaylistSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
})

export const addSongToPlaylistSchema = z.object({
  videoId: z.string().min(1),
  title: z.string().min(1).max(500),
  artist: z.string().min(1).max(200),
  thumbnailUrl: z.string().url().optional(),
  duration: z.string().regex(/^\d+:\d{2}$/),
  durationSec: z.number().int().positive(),
})

export const reorderPlaylistSchema = z.object({
  songIds: z.array(z.string().uuid()).min(1),
})

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  page: z.coerce.number().int().min(1).default(1),
  source: z.enum(['youtube', 'lastfm', 'all']).optional(),
})

export const historyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  page: z.coerce.number().int().min(1).default(1),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ForgotPasswordQuestionInput = z.infer<typeof forgotPasswordQuestionSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type CreatePlaylistInput = z.infer<typeof createPlaylistSchema>
export type UpdatePlaylistInput = z.infer<typeof updatePlaylistSchema>
export type AddSongToPlaylistInput = z.infer<typeof addSongToPlaylistSchema>
export type ReorderPlaylistInput = z.infer<typeof reorderPlaylistSchema>
export type SearchQuery = z.infer<typeof searchQuerySchema>
export type HistoryQuery = z.infer<typeof historyQuerySchema>