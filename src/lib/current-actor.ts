import { createServerFn } from '@tanstack/react-start'
import { and, asc, eq } from 'drizzle-orm'
import { db } from '#/db/index'
import { users } from '#/db/schema'

// Stand-in for a real session/auth system, which doesn't exist yet in this
// app: resolves the acting admin as the first active admin account so admin
// pages can call the RBAC-guarded server functions in src/server/*.
export const getCurrentAdminActor = createServerFn({ method: 'GET' }).handler(
  async () => {
    const admin = await db.query.users.findFirst({
      where: and(eq(users.role, 'admin'), eq(users.isActive, true)),
      columns: { id: true, email: true, firstName: true, lastName: true },
      orderBy: [asc(users.id)],
    })
    if (!admin) {
      throw new Error(
        'No active admin account found. Seed an admin user to access admin tools.',
      )
    }
    return admin
  },
)
