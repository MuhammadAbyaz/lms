import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { registerSchema } from '#/lib/schemas/auth.ts'
import { registerUser } from '#/lib/auth.functions.ts'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  const register = useServerFn(registerUser)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'pending' | 'success'>('idle')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const parsed = registerSchema.safeParse(form)
    if (!parsed.success) {
      const errors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        errors[String(issue.path[0])] = issue.message
      }
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
    setStatus('pending')

    try {
      await register({ data: parsed.data })
      setStatus('success')
    } catch (error) {
      setStatus('idle')
      setFormError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    }
  }

  if (status === 'success') {
    return (
      <main className="page-wrap py-14">
        <section className="demo-panel demo-center mx-auto max-w-md text-center">
          <h1 className="demo-title mb-3 text-2xl">Account created</h1>
          <p className="demo-muted m-0">
            Your account is ready. You can log in now.
          </p>
          <p className="demo-muted mt-4">
            <Link to="/login" className="font-semibold">
              Log in
            </Link>
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="page-wrap py-14">
      <section className="demo-panel mx-auto max-w-md">
        <p className="island-kicker mb-2">Create account</p>
        <h1 className="demo-title mb-6 text-2xl">Sign up for LMS</h1>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex gap-3">
            <label className="flex-1 text-sm font-semibold text-[var(--sea-ink)]">
              First name
              <input
                className="demo-input mt-1"
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                autoComplete="given-name"
              />
              {fieldErrors.firstName && (
                <p className="mt-1 text-xs text-[#9f3030]">
                  {fieldErrors.firstName}
                </p>
              )}
            </label>
            <label className="flex-1 text-sm font-semibold text-[var(--sea-ink)]">
              Last name
              <input
                className="demo-input mt-1"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                autoComplete="family-name"
              />
              {fieldErrors.lastName && (
                <p className="mt-1 text-xs text-[#9f3030]">
                  {fieldErrors.lastName}
                </p>
              )}
            </label>
          </div>

          <label className="text-sm font-semibold text-[var(--sea-ink)]">
            Email
            <input
              className="demo-input mt-1"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-[#9f3030]">{fieldErrors.email}</p>
            )}
          </label>

          <label className="text-sm font-semibold text-[var(--sea-ink)]">
            Password
            <input
              className="demo-input mt-1"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
            />
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-[#9f3030]">
                {fieldErrors.password}
              </p>
            )}
          </label>

          {formError && (
            <p className="demo-alert demo-alert-danger m-0 text-sm">
              {formError}
            </p>
          )}

          <button
            className="demo-button"
            type="submit"
            disabled={status === 'pending'}
          >
            {status === 'pending' ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="demo-muted mt-6 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold">
            Log in
          </Link>
        </p>
      </section>
    </main>
  )
}
