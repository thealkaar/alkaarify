import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../index.js'
import { registerSchema, loginSchema, resetPasswordSchema, ERROR_CODES, HTTP_STATUS, type RegisterInput, type LoginInput, type ResetPasswordInput } from '@alkaarify/core'
import { AppError, ConflictError, NotFoundError } from '../middleware/errorHandler.js'

const JWT_SECRET = process.env.JWT_SECRET!
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m'
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d'

function normalizeAnswer(answer: string): string {
  return answer.trim().toLowerCase()
}

export async function registerUser(input: RegisterInput) {
  const validated = registerSchema.parse(input)

  const existingUser = await prisma.user.findUnique({
    where: { username: validated.username.toLowerCase() },
  })

  if (existingUser) {
    throw new ConflictError('Username is already taken')
  }

  const passwordHash = await bcrypt.hash(validated.password, 12)
  const securityAnswerHash = await bcrypt.hash(normalizeAnswer(validated.securityAnswer), 12)

  const user = await prisma.user.create({
    data: {
      username: validated.username.toLowerCase(),
      passwordHash,
      securityQuestion: validated.securityQuestion,
      securityAnswerHash,
    },
    select: { id: true, username: true, createdAt: true },
  })

  return user
}

export async function loginUser(input: LoginInput) {
  const validated = loginSchema.parse(input)

  const user = await prisma.user.findUnique({
    where: { username: validated.username.toLowerCase() },
  })

  if (!user) {
    throw new AppError('Invalid username or password', ERROR_CODES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED)
  }

  const passwordValid = await bcrypt.compare(validated.password, user.passwordHash)
  if (!passwordValid) {
    throw new AppError('Invalid username or password', ERROR_CODES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED)
  }

  const tokens = generateTokens(user.id, user.username)
  await saveRefreshToken(user.id, tokens.refreshToken)

  return {
    user: { id: user.id, username: user.username },
    ...tokens,
  }
}

export async function logoutUser(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null, refreshTokenExpiry: null },
  })
}

export async function refreshAccessToken(refreshToken: string) {
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as { userId: string; username: string }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, username: true, refreshToken: true, refreshTokenExpiry: true },
    })

    if (!user || user.refreshToken !== refreshToken || !user.refreshTokenExpiry || user.refreshTokenExpiry < new Date()) {
      throw new AppError('Invalid refresh token', ERROR_CODES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED)
    }

    const tokens = generateTokens(user.id, user.username)
    await saveRefreshToken(user.id, tokens.refreshToken)

    return tokens
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      throw new AppError('Invalid refresh token', ERROR_CODES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED)
    }
    throw err
  }
}

export async function getSecurityQuestion(username: string) {
  const user = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
    select: { securityQuestion: true },
  })

  if (!user) {
    throw new NotFoundError('User')
  }

  return { username, securityQuestion: user.securityQuestion }
}

export async function resetPassword(input: ResetPasswordInput) {
  const validated = resetPasswordSchema.parse(input)

  const user = await prisma.user.findUnique({
    where: { username: validated.username.toLowerCase() },
    select: { id: true, securityAnswerHash: true },
  })

  if (!user) {
    throw new NotFoundError('User')
  }

  const answerValid = await bcrypt.compare(normalizeAnswer(validated.securityAnswer), user.securityAnswerHash)
  if (!answerValid) {
    throw new AppError('Incorrect security answer', ERROR_CODES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED)
  }

  const newPasswordHash = await bcrypt.hash(validated.newPassword, 12)

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: newPasswordHash },
  })

  return { message: 'Password reset successful' }
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true, email: true, createdAt: true, updatedAt: true },
  })

  if (!user) {
    throw new NotFoundError('User')
  }

  return user
}

function generateTokens(userId: string, username: string) {
  const accessToken = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] })
  const refreshToken = jwt.sign({ userId, username }, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'] })

  return { accessToken, refreshToken }
}

async function saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
  const expiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken, refreshTokenExpiry: expiry },
  })
}