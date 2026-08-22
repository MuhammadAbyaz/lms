import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { loginSchema } from '#/lib/schemas/auth.ts'
import { loginUser } from '#/lib/auth.functions.ts'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const login = useServerFn(loginUser)
  const [form, setForm] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const parsed = loginSchema.safeParse(form)
    if (!parsed.success) {
      const errors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        errors[String(issue.path[0])] = issue.message
      }
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
    setPending(true)

    try {
      await login({ data: parsed.data })
    } catch (error) {
      setPending(false)
      setFormError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    }
  }

  return (
    <main className="page-wrap py-14">
      <section className="demo-panel mx-auto max-w-md">
        <p className="island-kicker mb-2">Welcome back</p>
        <h1 className="demo-title mb-6 text-2xl">Log in to LMS</h1>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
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

          <button className="demo-button" type="submit" disabled={pending}>
            {pending ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <div className="demo-muted mt-6 flex justify-between text-sm">
          <Link to="/forgot-password" className="font-semibold">
            Forgot password?
          </Link>
          <Link to="/signup" className="font-semibold">
            Create an account
          </Link>
        </div>
      </section>
    </main>
  )
}
