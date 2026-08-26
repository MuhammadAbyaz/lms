export type CourseStatus = 'draft' | 'published'

export type CourseInput = {
  title: string
  description: string
  category: string
  instructorName: string
  price: string
  status: CourseStatus
}

export type CourseFormErrors = Partial<Record<keyof CourseInput, string>>

const MAX_TITLE_LENGTH = 120
const MAX_CATEGORY_LENGTH = 60
const MAX_INSTRUCTOR_LENGTH = 80

export function validateCourseInput(input: CourseInput): CourseFormErrors {
  const errors: CourseFormErrors = {}

  const title = input.title.trim()
  if (!title) {
    errors.title = 'Title is required.'
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`
  }

  const description = input.description.trim()
  if (!description) {
    errors.description = 'Description is required.'
  }

  const category = input.category.trim()
  if (!category) {
    errors.category = 'Category is required.'
  } else if (category.length > MAX_CATEGORY_LENGTH) {
    errors.category = `Category must be ${MAX_CATEGORY_LENGTH} characters or fewer.`
  }

  const instructorName = input.instructorName.trim()
  if (!instructorName) {
    errors.instructorName = 'Instructor name is required.'
  } else if (instructorName.length > MAX_INSTRUCTOR_LENGTH) {
    errors.instructorName = `Instructor name must be ${MAX_INSTRUCTOR_LENGTH} characters or fewer.`
  }

  const price = Number(input.price)
  if (input.price.trim() === '' || Number.isNaN(price)) {
    errors.price = 'Price must be a number.'
  } else if (price < 0) {
    errors.price = 'Price cannot be negative.'
  }

  return errors
}

export function isCourseInputValid(input: CourseInput): boolean {
  return Object.keys(validateCourseInput(input)).length === 0
}
