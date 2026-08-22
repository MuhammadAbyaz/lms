import { createFileRoute, redirect } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { getCurrentUser, logoutUser } from '#/lib/auth.functions.ts'

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    const user = await getCurrentUser()
    if (!user) {
      throw redirect({ to: '/login' })
    }
    if (user.role !== 'admin') {
      throw redirect({ to: '/dashboard' })
    }
    return { user }
  },
  component: AdminPage,
})

function AdminPage() {
  const { user } = Route.useRouteContext()
  const logout = useServerFn(logoutUser)

  return (
    <main className="page-wrap py-14">
      <section className="demo-panel mx-auto max-w-2xl">
        <p className="island-kicker mb-2">Admin console</p>
        <h1 className="demo-title mb-3 text-2xl">
          Welcome back, {user.firstName}
        </h1>
        <p className="demo-muted mb-6">
          You&apos;re logged in as <strong>{user.email}</strong> (admin).
        </p>
        <button
          className="demo-button demo-button-secondary"
          onClick={() => logout()}
        >
          Log out
        </button>
      </section>
    </main>
  )
}
