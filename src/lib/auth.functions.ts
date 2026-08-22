import { createServerFn } from '@tanstack/react-start'
import { redirect } from '@tanstack/react-router'
import { setResponseStatus } from '@tanstack/react-start/server'
import { eq, and, isNull } from 'drizzle-orm'
import { db } from '#/db/index.ts'
import { users, verificationTokens } from '#/db/schema.ts'
import {
  loginSchema,
  registerSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '#/lib/schemas/auth.ts'
import { hashPassword, verifyPassword } from '#/lib/password.server.ts'
import { generateToken, hashToken } from '#/lib/tokens.server.ts'
import {
  createUserSession,
  destroySession,
  getSessionUser,
  invalidateAllUserSessions,
} from '#/lib/session.server.ts'
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '#/lib/email/send.server.ts'
import { AppError } from '#/lib/errors.ts'

const GENERIC_REGISTER_ERROR =
  'Unable to complete registration with the provided details.'
const GENERIC_LOGIN_ERROR = 'Invalid email or password.'
const EMAIL_VERIFICATION_TOKEN_TTL_MS = 1000 * 60 * 60 * 24
const PASSWORD_RESET_TOKEN_TTL_MS = 1000 * 60 * 15

function roleHomeRoute(role: string): string {
  return role === 'admin' ? '/admin' : '/dashboard'
}

export const registerUser = createServerFn({ method: 'POST' })
  .validator(registerSchema)
  .handler(async ({ data }) => {
    const existing = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    })
    if (existing) {
      setResponseStatus(400)
      throw new AppError(GENERIC_REGISTER_ERROR, 'REGISTRATION_FAILED', 400)
    }

    const passwordHash = await hashPassword(data.password)

    const [user] = await db
      .insert(users)
      .values({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        passwordHash,
        role: 'student',
      })
      .returning({
        id: users.id,
        firstName: users.firstName,
        email: users.email,
      })

    const token = generateToken()
    await db.insert(verificationTokens).values({
      userId: user.id,
      tokenHash: hashToken(token),
      type: 'email_verification',
      expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_TOKEN_TTL_MS),
    })

    await sendVerificationEmail({
      to: user.email,
      firstName: user.firstName,
      token,
    })

    return { success: true as const }
  })

export const loginUser = createServerFn({ method: 'POST' })
  .validator(loginSchema)
  .handler(async ({ data }) => {
    const user = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    })

    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      setResponseStatus(401)
      throw new AppError(GENERIC_LOGIN_ERROR, 'INVALID_CREDENTIALS', 401)
    }

    if (!user.emailVerifiedAt) {
      setResponseStatus(403)
      throw new AppError(
        'Please verify your email address before logging in.',
        'EMAIL_NOT_VERIFIED',
        403,
      )
    }

    await createUserSession(user.id)

    throw redirect({ to: roleHomeRoute(user.role) })
  })

export const logoutUser = createServerFn({ method: 'POST' }).handler(
  async () => {
    await destroySession()
    throw redirect({ to: '/login' })
  },
)

export const getCurrentUser = createServerFn().handler(async () => {
  return await getSessionUser()
})

export const verifyEmail = createServerFn({ method: 'POST' })
  .validator(verifyEmailSchema)
  .handler(async ({ data }) => {
    const tokenHash = hashToken(data.token)

    const record = await db.query.verificationTokens.findFirst({
      where: and(
        eq(verificationTokens.tokenHash, tokenHash),
        eq(verificationTokens.type, 'email_verification'),
        isNull(verificationTokens.usedAt),
      ),
    })

    if (!record || record.expiresAt.getTime() < Date.now()) {
      setResponseStatus(400)
      throw new AppError(
        'This verification link is invalid or has expired.',
        'INVALID_TOKEN',
        400,
      )
    }

    await db
      .update(users)
      .set({ emailVerifiedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, record.userId))
    await db
      .update(verificationTokens)
      .set({ usedAt: new Date() })
      .where(eq(verificationTokens.id, record.id))

    throw redirect({ to: '/login' })
  })

export const requestPasswordReset = createServerFn({ method: 'POST' })
  .validator(requestPasswordResetSchema)
  .handler(async ({ data }) => {
    const user = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    })

    if (user) {
      const token = generateToken()
      await db.insert(verificationTokens).values({
        userId: user.id,
        tokenHash: hashToken(token),
        type: 'password_reset',
        expiresAt: new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS),
      })

      await sendPasswordResetEmail({
        to: user.email,
        firstName: user.firstName,
        token,
      })
    }

    return {
      message:
        'If an account exists for that email, a password reset link has been sent.',
    }
  })

export const resetPassword = createServerFn({ method: 'POST' })
  .validator(resetPasswordSchema)
  .handler(async ({ data }) => {
    const tokenHash = hashToken(data.token)

    const record = await db.query.verificationTokens.findFirst({
      where: and(
        eq(verificationTokens.tokenHash, tokenHash),
        eq(verificationTokens.type, 'password_reset'),
        isNull(verificationTokens.usedAt),
      ),
    })

    if (!record || record.expiresAt.getTime() < Date.now()) {
      setResponseStatus(400)
      throw new AppError(
        'This reset link is invalid or has expired.',
        'INVALID_TOKEN',
        400,
      )
    }

    const passwordHash = await hashPassword(data.password)

    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, record.userId))
    await db
      .update(verificationTokens)
      .set({ usedAt: new Date() })
      .where(eq(verificationTokens.id, record.id))
    await invalidateAllUserSessions(record.userId)

    throw redirect({ to: '/login' })
  })
