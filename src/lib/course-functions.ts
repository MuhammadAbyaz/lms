import { createServerFn } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'
import { db } from '#/db/index'
import { courses } from '#/db/schema'
import type { CourseInput } from '#/lib/course-validation'
import { validateCourseInput } from '#/lib/course-validation'

function assertValidCourseInput(data: CourseInput) {
  const errors = validateCourseInput(data)
  if (Object.keys(errors).length > 0) {
    throw new Error(
      `Invalid course data: ${Object.values(errors).join(' ')}`,
    )
  }
}

export const listCourses = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await db.query.courses.findMany({
      orderBy: [desc(courses.createdAt)],
    })
  },
)

export const listPublishedCourses = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await db.query.courses.findMany({
      where: eq(courses.status, 'published'),
      orderBy: [desc(courses.createdAt)],
    })
  },
)

export const getCourse = createServerFn({ method: 'GET' })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, data.id),
    })
    if (!course) {
      throw new Error('Course not found')
    }
    return course
  })

export const createCourse = createServerFn({ method: 'POST' })
  .validator((data: CourseInput) => data)
  .handler(async ({ data }) => {
    assertValidCourseInput(data)
    const [course] = await db
      .insert(courses)
      .values({
        title: data.title.trim(),
        description: data.description.trim(),
        category: data.category.trim(),
        instructorName: data.instructorName.trim(),
        price: data.price,
        status: data.status,
      })
      .returning()
    return course
  })

export const updateCourse = createServerFn({ method: 'POST' })
  .validator((data: { id: number } & CourseInput) => data)
  .handler(async ({ data }) => {
    const { id, ...rest } = data
    assertValidCourseInput(rest)
    const rows = await db
      .update(courses)
      .set({
        title: rest.title.trim(),
        description: rest.description.trim(),
        category: rest.category.trim(),
        instructorName: rest.instructorName.trim(),
        price: rest.price,
        status: rest.status,
        updatedAt: new Date(),
      })
      .where(eq(courses.id, id))
      .returning()
    const course = rows.at(0)
    if (!course) {
      throw new Error('Course not found')
    }
    return course
  })

export const deleteCourse = createServerFn({ method: 'POST' })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await db.delete(courses).where(eq(courses.id, data.id))
    return { success: true }
  })

export const setCourseStatus = createServerFn({ method: 'POST' })
  .validator((data: { id: number; status: 'draft' | 'published' }) => data)
  .handler(async ({ data }) => {
    const rows = await db
      .update(courses)
      .set({ status: data.status, updatedAt: new Date() })
      .where(eq(courses.id, data.id))
      .returning()
    const course = rows.at(0)
    if (!course) {
      throw new Error('Course not found')
    }
    return course
  })
