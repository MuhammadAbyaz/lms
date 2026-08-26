export type UserFormInput = {
  email: string
  firstName: string
  lastName: string
  bio: string
  avatarUrl: string
}

export type UserFormErrors = Partial<Record<keyof UserFormInput, string>>

const MAX_NAME_LENGTH = 80
const MAX_BIO_LENGTH = 1000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateUserInput(
  input: UserFormInput,
  options: { requireEmail: boolean },
): UserFormErrors {
  const errors: UserFormErrors = {}

  if (options.requireEmail) {
    const email = input.email.trim()
    if (!email) {
      errors.email = 'Email is required.'
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = 'Enter a valid email address.'
    }
  }

  const firstName = input.firstName.trim()
  if (!firstName) {
    errors.firstName = 'First name is required.'
  } else if (firstName.length > MAX_NAME_LENGTH) {
    errors.firstName = `First name must be ${MAX_NAME_LENGTH} characters or fewer.`
  }

  const lastName = input.lastName.trim()
  if (!lastName) {
    errors.lastName = 'Last name is required.'
  } else if (lastName.length > MAX_NAME_LENGTH) {
    errors.lastName = `Last name must be ${MAX_NAME_LENGTH} characters or fewer.`
  }

  if (input.bio.trim().length > MAX_BIO_LENGTH) {
    errors.bio = `Bio must be ${MAX_BIO_LENGTH} characters or fewer.`
  }

  return errors
}
