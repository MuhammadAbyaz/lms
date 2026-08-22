import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { requestPasswordResetSchema } from '#/lib/schemas/auth.ts'
import { requestPasswordReset } from '#/lib/auth.functions.ts'

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const requestReset = useServerFn(requestPasswordReset)
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsed = requestPasswordResetSchema.safeParse({ email })
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? 'Enter a valid email address',
      )
      return
    }
    setFieldError(null)
    setPending(true)

    try {
      await requestReset({ data: parsed.data })
    } finally {
      setPending(false)
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <main className="page-wrap py-14">
        <section className="demo-panel demo-center mx-auto max-w-md text-center">
          <h1 className="demo-title mb-3 text-2xl">Check your inbox</h1>
          <p className="demo-muted m-0">
            If an account exists for {email}, we&apos;ve sent a password reset
            link. It expires in 15 minutes.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="page-wrap py-14">
      <section className="demo-panel mx-auto max-w-md">
        <p className="island-kicker mb-2">Password recovery</p>
        <h1 className="demo-title mb-6 text-2xl">Forgot your password?</h1>
        <p className="demo-muted mb-6 text-sm">
          Enter your account email and we&apos;ll send you a link to reset your
          password.
        </p>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="text-sm font-semibold text-[var(--sea-ink)]">
            Email
            <input
              className="demo-input mt-1"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {fieldError && (
              <p className="mt-1 text-xs text-[#9f3030]">{fieldError}</p>
            )}
          </label>

          <button className="demo-button" type="submit" disabled={pending}>
            {pending ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <p className="demo-muted mt-6 text-sm">
          <Link to="/login" className="font-semibold">
            Back to log in
          </Link>
        </p>
      </section>
    </main>
  )
}
