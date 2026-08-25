import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import {
  deleteCourse,
  listCourses,
  setCourseStatus,
} from '#/lib/course-functions'

export const Route = createFileRoute('/instructor/courses/')({
  component: InstructorCoursesPage,
  loader: async () => await listCourses(),
})

function InstructorCoursesPage() {
  const router = useRouter()
  const courses = Route.useLoaderData()
  const [pendingId, setPendingId] = useState<number | null>(null)

  async function handleToggleStatus(id: number, status: 'draft' | 'published') {
    setPendingId(id)
    try {
      await setCourseStatus({
        data: { id, status: status === 'published' ? 'draft' : 'published' },
      })
      router.invalidate()
    } finally {
      setPendingId(null)
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this course? This cannot be undone.')) return
    setPendingId(id)
    try {
      await deleteCourse({ data: { id } })
      router.invalidate()
    } finally {
      setPendingId(null)
    }
  }

  return (
    <main className="demo-page">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="island-kicker mb-2">Instructor</p>
          <h1 className="demo-title">Course Management</h1>
          <p className="demo-muted mt-2 max-w-xl text-sm">
            Create, edit, and publish the courses you teach.
          </p>
        </div>
        <Link to="/instructor/courses/new" className="demo-button whitespace-nowrap">
          + New Course
        </Link>
      </header>

      {courses.length === 0 ? (
        <div className="demo-panel text-center">
          <p className="demo-muted">
            You haven't created any courses yet.{' '}
            <Link to="/instructor/courses/new">Create your first course</Link>.
          </p>
        </div>
      ) : (
        <div className="demo-table-shell">
          <table className="demo-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td className="font-medium">{course.title}</td>
                  <td>{course.category}</td>
                  <td>{course.instructorName}</td>
                  <td>${Number(course.price).toFixed(2)}</td>
                  <td>
                    <span
                      className="demo-pill"
                      style={
                        course.status === 'published'
                          ? {
                              color: 'var(--palm)',
                              borderColor: 'color-mix(in oklab, var(--palm) 40%, var(--chip-line))',
                            }
                          : undefined
                      }
                    >
                      {course.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to="/instructor/courses/$courseId/edit"
                        params={{ courseId: String(course.id) }}
                        className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                        disabled={pendingId === course.id}
                        onClick={() => handleToggleStatus(course.id, course.status)}
                      >
                        {course.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="demo-button demo-button-danger !px-3 !py-1.5 !text-xs"
                        disabled={pendingId === course.id}
                        onClick={() => handleDelete(course.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
