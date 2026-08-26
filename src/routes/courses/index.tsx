import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { listPublishedCourses } from '#/lib/course-functions'

export const Route = createFileRoute('/courses/')({
  component: CourseCatalogPage,
  loader: async () => await listPublishedCourses(),
})

function CourseCatalogPage() {
  const courses = Route.useLoaderData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const categories = useMemo(
    () => Array.from(new Set(courses.map((course) => course.category))).sort(),
    [courses],
  )

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return courses.filter((course) => {
      const matchesQuery =
        !normalizedQuery ||
        course.title.toLowerCase().includes(normalizedQuery) ||
        course.description.toLowerCase().includes(normalizedQuery)
      const matchesCategory = category === 'all' || course.category === category
      return matchesQuery && matchesCategory
    })
  }, [courses, query, category])

  return (
    <main className="demo-page demo-page-wide">
      <header className="mb-8">
        <p className="island-kicker mb-2">Catalog</p>
        <h1 className="demo-title">Explore Courses</h1>
        <p className="demo-muted mt-2 max-w-xl text-sm">
          Browse courses published by our instructors.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          placeholder="Search courses…"
          className="demo-input sm:max-w-sm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search courses"
        />
        <select
          className="demo-select sm:max-w-xs"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="demo-panel text-center">
          <p className="demo-muted">No courses match your search.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Link
              key={course.id}
              to="/courses/$courseId"
              params={{ courseId: String(course.id) }}
              className="demo-card flex flex-col gap-3 no-underline"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="demo-section-title">{course.title}</h2>
                <span className="demo-pill whitespace-nowrap">
                  {course.category}
                </span>
              </div>
              <p className="demo-muted line-clamp-3 text-sm">
                {course.description}
              </p>
              <div className="mt-auto flex items-center justify-between pt-2 text-sm">
                <span className="demo-muted">By {course.instructorName}</span>
                <span className="font-semibold text-[var(--sea-ink)]">
                  ${Number(course.price).toFixed(2)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
