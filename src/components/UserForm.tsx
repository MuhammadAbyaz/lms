import { useState } from 'react'
import type { UserFormErrors, UserFormInput } from '#/lib/user-validation'
import { validateUserInput } from '#/lib/user-validation'

type UserFormProps = {
  mode: 'create' | 'edit'
  initialValues?: UserFormInput
  submitLabel: string
  pending?: boolean
  onSubmit: (input: UserFormInput) => void | Promise<void>
}

const EMPTY_VALUES: UserFormInput = {
  email: '',
  firstName: '',
  lastName: '',
  bio: '',
  avatarUrl: '',
}

export default function UserForm({
  mode,
  initialValues,
  submitLabel,
  pending = false,
  onSubmit,
}: UserFormProps) {
  const [values, setValues] = useState<UserFormInput>(
    initialValues ?? EMPTY_VALUES,
  )
  const [errors, setErrors] = useState<UserFormErrors>({})
  const [touched, setTouched] = useState<
    Partial<Record<keyof UserFormInput, boolean>>
  >({})

  const requireEmail = mode === 'create'

  function update<TKey extends keyof UserFormInput>(
    key: TKey,
    value: UserFormInput[TKey],
  ) {
    const next = { ...values, [key]: value }
    setValues(next)
    if (touched[key]) {
      setErrors(validateUserInput(next, { requireEmail }))
    }
  }

  function markTouched(key: keyof UserFormInput) {
    setTouched((prev) => ({ ...prev, [key]: true }))
    setErrors(validateUserInput(values, { requireEmail }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const validationErrors = validateUserInput(values, { requireEmail })
    setErrors(validationErrors)
    setTouched({
      email: true,
      firstName: true,
      lastName: true,
      bio: true,
      avatarUrl: true,
    })
    if (Object.keys(validationErrors).length > 0) return
    await onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {mode === 'create' && (
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="demo-input"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            onBlur={() => markTouched('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p
              id="email-error"
              className="mt-1.5 text-xs font-medium text-[#9f3030]"
            >
              {errors.email}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="firstName"
            className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]"
          >
            First Name
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            className="demo-input"
            value={values.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            onBlur={() => markTouched('firstName')}
            aria-invalid={Boolean(errors.firstName)}
          />
          {errors.firstName && (
            <p className="mt-1.5 text-xs font-medium text-[#9f3030]">
              {errors.firstName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="lastName"
            className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]"
          >
            Last Name
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            className="demo-input"
            value={values.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            onBlur={() => markTouched('lastName')}
            aria-invalid={Boolean(errors.lastName)}
          />
          {errors.lastName && (
            <p className="mt-1.5 text-xs font-medium text-[#9f3030]">
              {errors.lastName}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="avatarUrl"
          className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]"
        >
          Avatar URL
        </label>
        <input
          id="avatarUrl"
          name="avatarUrl"
          type="text"
          placeholder="https://…"
          className="demo-input"
          value={values.avatarUrl}
          onChange={(e) => update('avatarUrl', e.target.value)}
          onBlur={() => markTouched('avatarUrl')}
        />
      </div>

      <div>
        <label
          htmlFor="bio"
          className="mb-1.5 block text-sm font-semibold text-[var(--sea-ink)]"
        >
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          className="demo-textarea"
          value={values.bio}
          onChange={(e) => update('bio', e.target.value)}
          onBlur={() => markTouched('bio')}
          aria-invalid={Boolean(errors.bio)}
        />
        {errors.bio && (
          <p className="mt-1.5 text-xs font-medium text-[#9f3030]">
            {errors.bio}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button type="submit" className="demo-button" disabled={pending}>
          {pending ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
