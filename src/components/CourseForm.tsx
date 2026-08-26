import { useState } from 'react'
import type { CourseFormErrors, CourseInput } from '#/lib/course-validation'
import { validateCourseInput } from '#/lib/course-validation'

const CATEGORY_OPTIONS = [
  'Development',
  'Business',
  'Design',
  'Marketing',
  'Data Science',
  'Personal Development',
]

type CourseFormProps = {
  initialValues?: CourseInput
  submitLabel: string
  pending?: boolean
  onSubmit: (input: CourseInput) => void | Promise<void>
}

const EMPTY_VALUES: CourseInput = {
  title: '',
  description: '',
  category: CATEGORY_OPTIONS[0],
  instructorName: '',
  price: '0',
  status: 'draft',
}

export default function CourseForm({
  initialValues,
  submitLabel,
  pending = false,
  onSubmit,
}: CourseFormProps) {
  const [values, setValues] = useState<CourseInput>(
    initialValues ?? EMPTY_VALUES,
  )
  const [errors, setErrors] = useState<CourseFormErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof CourseInput, boolean>>>({})

  function update<TKey extends keyof CourseInput>(
    key: TKey,
    value: CourseInput[TKey],
  ) {
    const next = { ...values, [key]: value }
    setValues(next)
    if (touched[key]) {
      setErrors(validateCourseInput(next))
    }
  }

  function markTouched(key: keyof CourseInput) {
    setTouched((prev) => ({ ...prev, [key]: true }))
    setErrors(validateCourseInput(values))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const validationErrors = validateCourseInput(values)
    setErrors(validationErrors)
    setTouched({
      title: true,
      description: true,
      category: true,
      instructorName: true,
      price: true,
      status: true,
    })
    if (Object.keys(validationErrors).length > 0) return
    await onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className="demo-input"
          value={values.title}
          onChange={(e) => update('title', e.target.value)}
          onBlur={() => markTouched('title')}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <p id="title-error" className="mt-1.5 text-xs font-medium text-[#9f3030]">
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          className="demo-textarea"
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          onBlur={() => markTouched('description')}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="mt-1.5 text-xs font-medium text-[#9f3030]">
            {errors.description}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]">
            Category
          </label>
          <select
            id="category"
            name="category"
            className="demo-select"
            value={values.category}
            onChange={(e) => update('category', e.target.value)}
            onBlur={() => markTouched('category')}
            aria-invalid={Boolean(errors.category)}
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1.5 text-xs font-medium text-[#9f3030]">{errors.category}</p>
          )}
        </div>

        <div>
          <label htmlFor="instructorName" className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]">
            Instructor Name
          </label>
          <input
            id="instructorName"
            name="instructorName"
            type="text"
            className="demo-input"
            value={values.instructorName}
            onChange={(e) => update('instructorName', e.target.value)}
            onBlur={() => markTouched('instructorName')}
            aria-invalid={Boolean(errors.instructorName)}
          />
          {errors.instructorName && (
            <p className="mt-1.5 text-xs font-medium text-[#9f3030]">{errors.instructorName}</p>
          )}
        </div>

        <div>
          <label htmlFor="price" className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]">
            Price (USD)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            className="demo-input"
            value={values.price}
            onChange={(e) => update('price', e.target.value)}
            onBlur={() => markTouched('price')}
            aria-invalid={Boolean(errors.price)}
          />
          {errors.price && (
            <p className="mt-1.5 text-xs font-medium text-[#9f3030]">{errors.price}</p>
          )}
        </div>

        <div>
          <label htmlFor="status" className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]">
            Status
          </label>
          <select
            id="status"
            name="status"
            className="demo-select"
            value={values.status}
            onChange={(e) => update('status', e.target.value as CourseInput['status'])}
            onBlur={() => markTouched('status')}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button type="submit" className="demo-button" disabled={pending}>
          {pending ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
