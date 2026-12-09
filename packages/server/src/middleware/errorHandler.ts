import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { HTTP_STATUS, ERROR_CODES } from '@alkaarify/core'
import type { AuthenticatedRequest } from './auth.js'

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly code: string = ERROR_CODES.INTERNAL_ERROR,
    public readonly statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    public readonly details?: unknown
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, ERROR_CODES.VALIDATION_ERROR, HTTP_STATUS.BAD_REQUEST, details)
    this.name = 'ValidationError'
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required', code: string = ERROR_CODES.AUTHENTICATION_REQUIRED) {
    super(message, code, HTTP_STATUS.UNAUTHORIZED)
    this.name = 'AuthenticationError'
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, ERROR_CODES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    this.name = 'NotFoundError'
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, ERROR_CODES.USERNAME_TAKEN, HTTP_STATUS.CONFLICT)
    this.name = 'ConflictError'
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('Error:', err)

  if (err instanceof ZodError) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: 'Validation failed',
      code: ERROR_CODES.VALIDATION_ERROR,
      details: err.flatten().fieldErrors,
    })
    return
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      details: err.details,
    })
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = err.meta?.target as string[] | undefined
      res.status(HTTP_STATUS.CONFLICT).json({
        error: `${target?.join(', ') || 'Field'} already exists`,
        code: ERROR_CODES.USERNAME_TAKEN,
      })
      return
    }
    if (err.code === 'P2025') {
      res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Record not found',
        code: ERROR_CODES.USER_NOT_FOUND,
      })
      return
    }
  }

  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    code: ERROR_CODES.INTERNAL_ERROR,
  })
}

export const asyncHandler = (
  fn: (req: AuthenticatedRequest, res: Response, next: NextFunction) => unknown
) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}