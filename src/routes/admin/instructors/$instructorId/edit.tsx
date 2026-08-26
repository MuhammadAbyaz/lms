import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { useState } from 'react'
import UserForm from '#/components/UserForm'
import { listCourses } from '#/lib/course-functions'
import { getCurrentAdminActor } from '#/lib/current-actor'
import type { UserFormInput } from '#/lib/user-validation'
import { getInstructor, updateInstructor } from '#/server/instructors'

export const Route = createFileRoute('/admin/instructors/$instructorId/edit')({
  component: EditInstructorPage,
  loader: async ({ params }) => {
    const instructorId = Number(params.instructorId)
    if (!Number.isInteger(instructorId)) {
      throw notFound()
    }
    const actor = await getCurrentAdminActor()
    try {
      const [instructor, courses] = await Promise.all([
        getInstructor({ data: { actorId: actor.id, instructorId } }),
        listCourses(),
      ])
      return {
        actor,
        instructor,
        assignedCourses: courses.filter((c) => c.instructorId === instructorId),
      }
    } catch {
      throw notFound()
    }
  },
  notFoundComponent: () => (
    <main className="demo-page demo-center">
      <div className="demo-panel text-center">
        <p className="demo-muted">Instructor not found.</p>
      </div>
    </main>
  ),
})

function EditInstructorPage() {
  const navigate = useNavigate()
  const { actor, instructor, assignedCourses } = Route.useLoaderData()
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const initialValues: UserFormInput = {
    email: instructor.email,
    firstName: instructor.firstName,
    lastName: instructor.lastName,
    bio: instructor.bio ?? '',
    avatarUrl: instructor.avatarUrl ?? '',
  }

  async function handleSubmit(input: UserFormInput) {
    setPending(true)
    setServerError(null)
    try {
      await updateInstructor({
        data: {
          actorId: actor.id,
          instructorId: instructor.id,
          firstName: input.firstName,
          lastName: input.lastName,
          bio: input.bio,
          avatarUrl: input.avatarUrl,
        },
      })
      await navigate({ to: '/admin/instructors' })
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'Failed to update instructor.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="demo-page demo-page-wide">
      <header className="mb-8">
        <p className="island-kicker mb-2">Admin</p>
        <h1 className="demo-title">Edit Instructor</h1>
        <p className="demo-muted mt-2 max-w-xl text-sm">
          Update the profile for {instructor.firstName} {instructor.lastName}.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="demo-panel">
          {serverError && (
            <div className="demo-alert demo-alert-danger mb-5">
              {serverError}
            </div>
          )}
          <UserForm
            mode="edit"
            initialValues={initialValues}
            submitLabel="Save Changes"
            pending={pending}
            onSubmit={handleSubmit}
          />
        </div>

        <div className="demo-panel">
          <h2 className="demo-section-title mb-4">Assigned Courses</h2>
          {assignedCourses.length === 0 ? (
            <p className="demo-muted text-sm">No courses assigned.</p>
          ) : (
            <ul className="space-y-2">
              {assignedCourses.map((course) => (
                <li key={course.id} className="demo-list-item">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{course.title}</span>
                    <span className="demo-pill">{course.status}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Link to="/admin/instructors" className="demo-muted text-sm">
          ← Back to instructors
        </Link>
      </div>
    </main>
  )
}
