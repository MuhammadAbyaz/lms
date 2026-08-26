import { createServerFn } from '@tanstack/react-start'
import { and, eq, ilike, or, sql } from 'drizzle-orm'
import { db } from '#/db/index'
import { courses, users } from '#/db/schema'
import { generateTemporaryPassword, hashPassword } from '#/lib/credentials'
import { requireRole } from '#/lib/rbac'

const instructorColumns = {
  id: true,
  email: true,
  role: true,
  firstName: true,
  lastName: true,
  bio: true,
  avatarUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const

const publicInstructorColumns = {
  id: true,
  firstName: true,
  lastName: true,
  bio: true,
  avatarUrl: true,
} as const

export const createInstructor = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      actorId: number
      email: string
      firstName: string
      lastName: string
      bio?: string
      avatarUrl?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])

    const temporaryPassword = generateTemporaryPassword()
    const [instructor] = await db
      .insert(users)
      .values({
        email: data.email.trim().toLowerCase(),
        passwordHash: hashPassword(temporaryPassword),
        role: 'instructor',
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        bio: data.bio?.trim(),
        avatarUrl: data.avatarUrl?.trim(),
      })
      .returning()

    const { passwordHash: _passwordHash, ...publicInstructor } = instructor
    return { instructor: publicInstructor, temporaryPassword }
  })

export const getInstructors = createServerFn({ method: 'GET' })
  .validator(
    (data: {
      actorId: number
      search?: string
      limit?: number
      offset?: number
    }) => data,
  )
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])

    const limit = Math.min(Math.max(data.limit ?? 20, 1), 100)
    const offset = Math.max(data.offset ?? 0, 0)
    const search = data.search?.trim()

    const searchCondition = search
      ? or(
          ilike(users.firstName, `%${search}%`),
          ilike(users.lastName, `%${search}%`),
          ilike(users.email, `%${search}%`),
        )
      : undefined

    const whereClause = searchCondition
      ? and(eq(users.role, 'instructor'), searchCondition)
      : eq(users.role, 'instructor')

    const [instructors, [{ total }]] = await Promise.all([
      db.query.users.findMany({
        where: whereClause,
        columns: instructorColumns,
        orderBy: (fields, { desc }) => [desc(fields.createdAt)],
        limit,
        offset,
      }),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(users)
        .where(whereClause),
    ])

    return { instructors, total, limit, offset }
  })

export const getInstructor = createServerFn({ method: 'GET' })
  .validator((data: { actorId: number; instructorId: number }) => data)
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])

    const instructor = await db.query.users.findFirst({
      where: and(eq(users.id, data.instructorId), eq(users.role, 'instructor')),
      columns: instructorColumns,
    })
    if (!instructor) {
      throw new Error('Instructor not found')
    }
    return instructor
  })

// Public, unauthenticated lookup for student-facing course detail pages (AC-2.4).
export const getPublicInstructor = createServerFn({ method: 'GET' })
  .validator((data: { instructorId: number }) => data)
  .handler(async ({ data }) => {
    const instructor = await db.query.users.findFirst({
      where: and(
        eq(users.id, data.instructorId),
        eq(users.role, 'instructor'),
        eq(users.isActive, true),
      ),
      columns: publicInstructorColumns,
    })
    if (!instructor) {
      throw new Error('Instructor not found')
    }
    return instructor
  })

export const updateInstructor = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      actorId: number
      instructorId: number
      firstName?: string
      lastName?: string
      bio?: string
      avatarUrl?: string
      isActive?: boolean
    }) => data,
  )
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])
    const { actorId: _actorId, instructorId, ...updates } = data

    const rows = await db
      .update(users)
      .set({
        ...(updates.firstName !== undefined && {
          firstName: updates.firstName.trim(),
        }),
        ...(updates.lastName !== undefined && {
          lastName: updates.lastName.trim(),
        }),
        ...(updates.bio !== undefined && { bio: updates.bio.trim() }),
        ...(updates.avatarUrl !== undefined && {
          avatarUrl: updates.avatarUrl.trim(),
        }),
        ...(updates.isActive !== undefined && { isActive: updates.isActive }),
        updatedAt: new Date(),
      })
      .where(and(eq(users.id, instructorId), eq(users.role, 'instructor')))
      .returning()

    const instructor = rows.at(0)
    if (!instructor) {
      throw new Error('Instructor not found')
    }
    const { passwordHash: _passwordHash, ...publicInstructor } = instructor
    return publicInstructor
  })

// AC-2.3: deactivating an instructor unpublishes their courses so students
// stop seeing them as live offerings until reassigned to another instructor.
export const deactivateInstructor = createServerFn({ method: 'POST' })
  .validator((data: { actorId: number; instructorId: number }) => data)
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])

    return await db.transaction(async (tx) => {
      const rows = await tx
        .update(users)
        .set({ isActive: false, updatedAt: new Date() })
        .where(
          and(eq(users.id, data.instructorId), eq(users.role, 'instructor')),
        )
        .returning()

      const instructor = rows.at(0)
      if (!instructor) {
        throw new Error('Instructor not found')
      }

      const unpublishedCourses = await tx
        .update(courses)
        .set({ status: 'draft', updatedAt: new Date() })
        .where(
          and(
            eq(courses.instructorId, data.instructorId),
            eq(courses.status, 'published'),
          ),
        )
        .returning({ id: courses.id })

      const { passwordHash: _passwordHash, ...publicInstructor } = instructor
      return {
        instructor: publicInstructor,
        unpublishedCourseIds: unpublishedCourses.map((c) => c.id),
      }
    })
  })
