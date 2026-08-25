import { pgEnum, pgTable, serial, text, timestamp, numeric } from 'drizzle-orm/pg-core'

export const todos = pgTable('todos', {
  id: serial().primaryKey(),
  title: text().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

export const courseStatusEnum = pgEnum('course_status', ['draft', 'published'])

export const courses = pgTable('courses', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull(),
  category: text().notNull(),
  instructorName: text('instructor_name').notNull(),
  price: numeric({ precision: 10, scale: 2 }).notNull().default('0'),
  status: courseStatusEnum().notNull().default('draft'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
