import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { errorHandler } from './middleware/errorHandler.js'
import { authMiddleware } from './middleware/auth.js'
import { authRouter } from './routes/auth.js'
import { searchRouter } from './routes/search.js'
import { playlistsRouter } from './routes/playlists.js'
import { likesRouter } from './routes/likes.js'
import { historyRouter } from './routes/history.js'
import { healthRouter } from './routes/health.js'
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

const app = express()
const PORT = process.env.PORT || 5000

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}))
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api/', limiter)

app.get('/api/health', healthRouter)

app.use('/api/auth', authRouter)
app.use('/api/search', searchRouter)
app.use('/api/playlists', authMiddleware, playlistsRouter)
app.use('/api/likes', authMiddleware, likesRouter)
app.use('/api/history', authMiddleware, historyRouter)

app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' })
})

app.use(errorHandler)

async function startServer(): Promise<void> {
  try {
    await prisma.$connect()
    console.log('✅ Database connected')
  } catch (err) {
    console.warn('⚠️ Database unavailable; API is starting in degraded mode:', err)
  }

  app.listen(PORT, () => {
    console.log(`🎵 Alkaarify API v2 running at http://localhost:${PORT}`)
    console.log(`📚 Health check: http://localhost:${PORT}/api/health`)
  })
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully')
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully')
  await prisma.$disconnect()
  process.exit(0)
})

startServer()