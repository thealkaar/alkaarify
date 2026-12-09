import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../index.js'
import { ERROR_CODES, HTTP_STATUS } from '@alkaarify/core'

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    username: string
  }
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        error: 'Authentication required',
        code: ERROR_CODES.AUTHENTICATION_REQUIRED,
      })
      return
    }

    const token = authHeader.slice(7)
    const jwtSecret = process.env.JWT_SECRET

    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured')
    }

    const decoded = jwt.verify(token, jwtSecret) as { userId: string; username: string }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, username: true },
    })

    if (!user) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        error: 'User not found',
        code: ERROR_CODES.USER_NOT_FOUND,
      })
      return
    }

    req.user = { id: user.id, username: user.username }
    next()
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        error: 'Token expired',
        code: ERROR_CODES.TOKEN_EXPIRED,
      })
      return
    }
    if (err instanceof jwt.JsonWebTokenError) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        error: 'Invalid token',
        code: ERROR_CODES.TOKEN_INVALID,
      })
      return
    }
    console.error('Auth middleware error:', err)
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      error: 'Authentication failed',
      code: ERROR_CODES.INTERNAL_ERROR,
    })
  }
}

export const optionalAuthMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      next()
      return
    }

    const token = authHeader.slice(7)
    const jwtSecret = process.env.JWT_SECRET!

    const decoded = jwt.verify(token, jwtSecret) as { userId: string; username: string }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, username: true },
    })

    if (user) {
      req.user = { id: user.id, username: user.username }
    }
    next()
  } catch {
    next()
  }
}