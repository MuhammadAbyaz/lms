import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  numeric,
  unique,
} from 'drizzle-orm/pg-core'

export const todos = pgTable('todos', {
  id: serial().primaryKey(),
  title: text().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

export const userRoleEnum = pgEnum('user_role', [
  'admin',
  'instructor',
  'student',
])

export const users = pgTable('users', {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum().notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  bio: text(),
  avatarUrl: text('avatar_url'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const courseStatusEnum = pgEnum('course_status', ['draft', 'published'])

export const courses = pgTable('courses', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull(),
  category: text().notNull(),
  instructorName: text('instructor_name').notNull(),
  instructorId: integer('instructor_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  price: numeric({ precision: 10, scale: 2 }).notNull().default('0'),
  status: courseStatusEnum().notNull().default('draft'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const enrollments = pgTable(
  'enrollments',
  {
    id: serial().primaryKey(),
    studentId: integer('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: integer('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [unique().on(table.studentId, table.courseId)],
)

export const grades = pgTable('grades', {
  id: serial().primaryKey(),
  studentId: integer('student_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  courseId: integer('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'restrict' }),
  score: numeric({ precision: 5, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
