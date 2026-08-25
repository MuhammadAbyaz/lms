import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import CourseForm from '#/components/CourseForm'
import { getCourse, updateCourse } from '#/lib/course-functions'
import type { CourseInput } from '#/lib/course-validation'

export const Route = createFileRoute('/instructor/courses/$courseId/edit')({
  component: EditCoursePage,
  loader: async ({ params }) => {
    const courseId = Number(params.courseId)
    if (!Number.isInteger(courseId)) {
      throw notFound()
    }
    try {
      return await getCourse({ data: { id: courseId } })
    } catch {
      throw notFound()
    }
  },
  notFoundComponent: () => (
    <main className="demo-page demo-center">
      <div className="demo-panel text-center">
        <p className="demo-muted">Course not found.</p>
      </div>
    </main>
  ),
})

function EditCoursePage() {
  const navigate = useNavigate()
  const course = Route.useLoaderData()
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const initialValues: CourseInput = {
    title: course.title,
    description: course.description,
    category: course.category,
    instructorName: course.instructorName,
    price: course.price,
    status: course.status,
  }

  async function handleSubmit(input: CourseInput) {
    setPending(true)
    setServerError(null)
    try {
      await updateCourse({ data: { id: course.id, ...input } })
      await navigate({ to: '/instructor/courses' })
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'Failed to update course.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="demo-page demo-page-wide">
      <header className="mb-8">
        <p className="island-kicker mb-2">Instructor</p>
        <h1 className="demo-title">Edit Course</h1>
        <p className="demo-muted mt-2 max-w-xl text-sm">
          Update the details for &ldquo;{course.title}&rdquo;.
        </p>
      </header>

      <div className="demo-panel max-w-2xl">
        {serverError && (
          <div className="demo-alert demo-alert-danger mb-5">{serverError}</div>
        )}
        <CourseForm
          initialValues={initialValues}
          submitLabel="Save Changes"
          pending={pending}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  )
}
