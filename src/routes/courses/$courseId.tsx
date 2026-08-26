import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import InstructorProfileCard from '#/components/InstructorProfileCard'
import { getCourse } from '#/lib/course-functions'
import { getPublicInstructor } from '#/server/instructors'

export const Route = createFileRoute('/courses/$courseId')({
  component: CourseDetailPage,
  loader: async ({ params }) => {
    const courseId = Number(params.courseId)
    if (!Number.isInteger(courseId)) {
      throw notFound()
    }

    let course
    try {
      course = await getCourse({ data: { id: courseId } })
    } catch {
      throw notFound()
    }
    if (course.status !== 'published') {
      throw notFound()
    }

    const instructor = course.instructorId
      ? await getPublicInstructor({
          data: { instructorId: course.instructorId },
        }).catch(() => null)
      : null

    return { course, instructor }
  },
  notFoundComponent: () => (
    <main className="demo-page demo-center">
      <div className="demo-panel text-center">
        <p className="demo-muted">Course not found.</p>
      </div>
    </main>
  ),
})

function CourseDetailPage() {
  const { course, instructor } = Route.useLoaderData()

  return (
    <main className="demo-page demo-page-wide">
      <p className="island-kicker mb-2">{course.category}</p>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <h1 className="demo-title">{course.title}</h1>
        <span className="demo-pill whitespace-nowrap text-base font-semibold text-[var(--sea-ink)]">
          ${Number(course.price).toFixed(2)}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="demo-panel">
          <h2 className="demo-section-title mb-3">About this course</h2>
          <p className="demo-muted whitespace-pre-line text-sm">
            {course.description}
          </p>
        </div>

        <div>
          {instructor ? (
            <InstructorProfileCard instructor={instructor} />
          ) : (
            <div className="demo-card">
              <p className="demo-muted text-sm">
                Taught by {course.instructorName}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Link to="/courses" className="demo-muted text-sm">
          ← Back to courses
        </Link>
      </div>
    </main>
  )
}
