import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import CourseForm from '#/components/CourseForm'
import { createCourse } from '#/lib/course-functions'
import type { CourseInput } from '#/lib/course-validation'

export const Route = createFileRoute('/instructor/courses/new')({
  component: NewCoursePage,
})

function NewCoursePage() {
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  async function handleSubmit(input: CourseInput) {
    setPending(true)
    setServerError(null)
    try {
      await createCourse({ data: input })
      await navigate({ to: '/instructor/courses' })
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'Failed to create course.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="demo-page demo-page-wide">
      <header className="mb-8">
        <p className="island-kicker mb-2">Instructor</p>
        <h1 className="demo-title">New Course</h1>
        <p className="demo-muted mt-2 max-w-xl text-sm">
          Fill in the details below to create a new course.
        </p>
      </header>

      <div className="demo-panel max-w-2xl">
        {serverError && (
          <div className="demo-alert demo-alert-danger mb-5">{serverError}</div>
        )}
        <CourseForm
          submitLabel="Create Course"
          pending={pending}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  )
}
