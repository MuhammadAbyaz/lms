import { createServerFn } from '@tanstack/react-start'
import { and, eq, ilike, or, sql } from 'drizzle-orm'
import { db } from '#/db/index'
import { enrollments, grades, users } from '#/db/schema'
import { generateTemporaryPassword, hashPassword } from '#/lib/credentials'
import { requireRole } from '#/lib/rbac'

const studentColumns = {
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

export const createStudent = createServerFn({ method: 'POST' })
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
    const [student] = await db
      .insert(users)
      .values({
        email: data.email.trim().toLowerCase(),
        passwordHash: hashPassword(temporaryPassword),
        role: 'student',
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        bio: data.bio?.trim(),
        avatarUrl: data.avatarUrl?.trim(),
      })
      .returning()

    const { passwordHash: _passwordHash, ...publicStudent } = student
    return { student: publicStudent, temporaryPassword }
  })

export const getStudents = createServerFn({ method: 'GET' })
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
      ? and(eq(users.role, 'student'), searchCondition)
      : eq(users.role, 'student')

    const [students, [{ total }]] = await Promise.all([
      db.query.users.findMany({
        where: whereClause,
        columns: studentColumns,
        orderBy: (fields, { desc }) => [desc(fields.createdAt)],
        limit,
        offset,
      }),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(users)
        .where(whereClause),
    ])

    return { students, total, limit, offset }
  })

export const updateStudent = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      actorId: number
      studentId: number
      firstName?: string
      lastName?: string
      bio?: string
      avatarUrl?: string
      isActive?: boolean
    }) => data,
  )
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])
    const { actorId: _actorId, studentId, ...updates } = data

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
      .where(and(eq(users.id, studentId), eq(users.role, 'student')))
      .returning()

    const student = rows.at(0)
    if (!student) {
      throw new Error('Student not found')
    }
    const { passwordHash: _passwordHash, ...publicStudent } = student
    return publicStudent
  })

export const deleteStudent = createServerFn({ method: 'POST' })
  .validator((data: { actorId: number; studentId: number }) => data)
  .handler(async ({ data }) => {
    await requireRole(data.actorId, ['admin'])

    const [[{ enrollmentCount }], [{ gradeCount }]] = await Promise.all([
      db
        .select({ enrollmentCount: sql<number>`count(*)::int` })
        .from(enrollments)
        .where(eq(enrollments.studentId, data.studentId)),
      db
        .select({ gradeCount: sql<number>`count(*)::int` })
        .from(grades)
        .where(eq(grades.studentId, data.studentId)),
    ])

    if (enrollmentCount > 0 || gradeCount > 0) {
      throw new Error(
        'Cannot hard-delete student with active course enrollments or grade history. Deactivate the account instead.',
      )
    }

    const rows = await db
      .delete(users)
      .where(and(eq(users.id, data.studentId), eq(users.role, 'student')))
      .returning({ id: users.id })

    if (!rows.at(0)) {
      throw new Error('Student not found')
    }
    return { success: true }
  })
