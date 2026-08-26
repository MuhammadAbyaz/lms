import { eq } from 'drizzle-orm'
import { db } from '#/db/index'
import { users } from '#/db/schema'

export type UserRole = (typeof users.$inferSelect)['role']

export class UnauthorizedError extends Error {
  constructor(message = 'Actor is not authenticated or inactive') {
    super(message)
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends Error {
  constructor(message = 'Actor does not have the required role') {
    super(message)
    this.name = 'ForbiddenError'
  }
}

export async function requireRole(
  actorId: number,
  allowedRoles: Array<UserRole>,
) {
  const actor = await db.query.users.findFirst({ where: eq(users.id, actorId) })
  if (!actor || !actor.isActive) {
    throw new UnauthorizedError()
  }
  if (!allowedRoles.includes(actor.role)) {
    throw new ForbiddenError(
      `Action requires one of roles [${allowedRoles.join(', ')}], actor has role "${actor.role}"`,
    )
  }
  return actor
}
