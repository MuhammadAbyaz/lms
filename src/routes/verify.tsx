import { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { verifyEmail } from '#/lib/auth.functions.ts'

export const Route = createFileRoute('/verify')({
  validateSearch: z.object({ token: z.string().optional() }),
  component: VerifyPage,
})

function VerifyPage() {
  const { token } = Route.useSearch()
  const verify = useServerFn(verifyEmail)
  const [status, setStatus] = useState<'pending' | 'error'>('pending')
  const [errorMessage, setErrorMessage] = useState(
    'This verification link is invalid or has expired.',
  )
  const attempted = useRef(false)

  useEffect(() => {
    if (attempted.current) return
    attempted.current = true

    if (!token) {
      setStatus('error')
      return
    }

    verify({ data: { token } }).catch((error: unknown) => {
      setStatus('error')
      if (error instanceof Error && error.message) {
        setErrorMessage(error.message)
      }
    })
  }, [token, verify])

  if (status === 'pending') {
    return (
      <main className="page-wrap py-14">
        <section className="demo-panel demo-center mx-auto max-w-md text-center">
          <p className="demo-muted m-0">Verifying your email…</p>
        </section>
      </main>
    )
  }

  return (
    <main className="page-wrap py-14">
      <section className="demo-panel mx-auto max-w-md text-center">
        <h1 className="demo-title mb-3 text-2xl">Verification failed</h1>
        <p className="demo-alert demo-alert-danger">{errorMessage}</p>
        <p className="demo-muted mt-4">
          <Link to="/login" className="font-semibold">
            Back to log in
          </Link>
        </p>
      </section>
    </main>
  )
}
