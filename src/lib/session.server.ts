import {
  getCookie,
  setCookie,
  deleteCookie,
} from '@tanstack/react-start/server'
import { eq } from 'drizzle-orm'
import { db } from '#/db/index.ts'
import { sessions, users } from '#/db/schema.ts'
import { isProduction } from './env.server.ts'
import { generateToken, hashToken } from './tokens.server.ts'

const SESSION_COOKIE_NAME = 'lms_session'
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7

export type SessionUser = {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'student' | 'instructor' | 'admin'
  emailVerifiedAt: Date | null
}

export async function createUserSession(userId: string): Promise<void> {
  const token = generateToken()
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

  await db.insert(sessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
  })

  setCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_MS / 1000,
  })
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = getCookie(SESSION_COOKIE_NAME)
  if (!token) return null

  const tokenHash = hashToken(token)
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.tokenHash, tokenHash),
  })

  if (!session) return null

  if (session.expiresAt.getTime() < Date.now()) {
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash))
    deleteCookie(SESSION_COOKIE_NAME, { path: '/' })
    return null
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.userId),
  })
  if (!user) return null

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt,
  }
}

export async function destroySession(): Promise<void> {
  const token = getCookie(SESSION_COOKIE_NAME)
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)))
  }
  deleteCookie(SESSION_COOKIE_NAME, { path: '/' })
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId))
}
