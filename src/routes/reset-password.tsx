import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { resetPasswordSchema } from '#/lib/schemas/auth.ts'
import { resetPassword } from '#/lib/auth.functions.ts'

export const Route = createFileRoute('/reset-password')({
  validateSearch: z.object({ token: z.string().optional() }),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token } = Route.useSearch()
  const submitReset = useServerFn(resetPassword)
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (!token) {
    return (
      <main className="page-wrap py-14">
        <section className="demo-panel mx-auto max-w-md text-center">
          <h1 className="demo-title mb-3 text-2xl">Missing reset link</h1>
          <p className="demo-alert demo-alert-danger">
            This page requires a valid password reset link from your email.
          </p>
          <p className="demo-muted mt-4">
            <Link to="/forgot-password" className="font-semibold">
              Request a new link
            </Link>
          </p>
        </section>
      </main>
    )
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const parsed = resetPasswordSchema.safeParse({ token, ...form })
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
      await submitReset({ data: parsed.data })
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
        <p className="island-kicker mb-2">Password recovery</p>
        <h1 className="demo-title mb-6 text-2xl">Choose a new password</h1>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="text-sm font-semibold text-[var(--sea-ink)]">
            New password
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

          <label className="text-sm font-semibold text-[var(--sea-ink)]">
            Confirm new password
            <input
              className="demo-input mt-1"
              type="password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              autoComplete="new-password"
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-[#9f3030]">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </label>

          {formError && (
            <p className="demo-alert demo-alert-danger m-0 text-sm">
              {formError}
            </p>
          )}

          <button className="demo-button" type="submit" disabled={pending}>
            {pending ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </section>
    </main>
  )
}
