import {
  createFileRoute,
  Link,
  useNavigate,
  useRouter,
} from '@tanstack/react-router'
import { useState } from 'react'
import Modal from '#/components/Modal'
import UserForm from '#/components/UserForm'
import { getCurrentAdminActor } from '#/lib/current-actor'
import type { UserFormInput } from '#/lib/user-validation'
import {
  createInstructor,
  deactivateInstructor,
  getInstructors,
  updateInstructor,
} from '#/server/instructors'

const PAGE_SIZE = 10

type InstructorsSearch = {
  q?: string
  page?: number
}

type Instructor = Awaited<
  ReturnType<typeof getInstructors>
>['instructors'][number]

export const Route = createFileRoute('/admin/instructors/')({
  component: AdminInstructorsPage,
  validateSearch: (search: Record<string, unknown>): InstructorsSearch => ({
    q: typeof search.q === 'string' && search.q ? search.q : undefined,
    page: search.page ? Math.max(1, Number(search.page) || 1) : undefined,
  }),
  loaderDeps: ({ search }) => ({ q: search.q, page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const actor = await getCurrentAdminActor()
    const result = await getInstructors({
      data: {
        actorId: actor.id,
        search: deps.q,
        limit: PAGE_SIZE,
        offset: (deps.page - 1) * PAGE_SIZE,
      },
    })
    return { actor, ...result }
  },
})

function AdminInstructorsPage() {
  const router = useRouter()
  const navigate = useNavigate({ from: Route.fullPath })
  const search = Route.useSearch()
  const { actor, instructors, total, limit, offset } = Route.useLoaderData()

  const [searchInput, setSearchInput] = useState(search.q ?? '')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [pending, setPending] = useState(false)
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)

  const page = Math.floor(offset / limit) + 1
  const totalPages = Math.max(1, Math.ceil(total / limit))

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    navigate({
      search: (prev) => ({
        ...prev,
        q: searchInput.trim() || undefined,
        page: 1,
      }),
    })
  }

  function openCreateModal() {
    setFormError(null)
    setShowCreateModal(true)
  }

  async function handleCreate(input: UserFormInput) {
    setPending(true)
    setFormError(null)
    try {
      const result = await createInstructor({
        data: {
          actorId: actor.id,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          bio: input.bio || undefined,
          avatarUrl: input.avatarUrl || undefined,
        },
      })
      setShowCreateModal(false)
      setBanner(
        `Instructor created. Temporary password: ${result.temporaryPassword}`,
      )
      router.invalidate()
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Failed to create instructor.',
      )
    } finally {
      setPending(false)
    }
  }

  async function handleToggleActive(instructor: Instructor) {
    setPendingId(instructor.id)
    setBanner(null)
    try {
      if (instructor.isActive) {
        const result = await deactivateInstructor({
          data: { actorId: actor.id, instructorId: instructor.id },
        })
        setBanner(
          result.unpublishedCourseIds.length > 0
            ? `Deactivated. ${result.unpublishedCourseIds.length} published course(s) were unpublished.`
            : 'Instructor deactivated.',
        )
      } else {
        await updateInstructor({
          data: {
            actorId: actor.id,
            instructorId: instructor.id,
            isActive: true,
          },
        })
      }
      router.invalidate()
    } finally {
      setPendingId(null)
    }
  }

  return (
    <main className="demo-page demo-page-wide">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="island-kicker mb-2">Admin</p>
          <h1 className="demo-title">Instructor Management</h1>
          <p className="demo-muted mt-2 max-w-xl text-sm">
            Search, register, and manage instructor accounts.
          </p>
        </div>
        <button
          type="button"
          className="demo-button whitespace-nowrap"
          onClick={openCreateModal}
        >
          + Add Instructor
        </button>
      </header>

      {banner && <div className="demo-alert mb-6">{banner}</div>}

      <form
        onSubmit={handleSearchSubmit}
        className="mb-6 flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="search"
          placeholder="Search by name or email…"
          className="demo-input sm:max-w-sm"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search instructors"
        />
        <button
          type="submit"
          className="demo-button demo-button-secondary whitespace-nowrap"
        >
          Search
        </button>
      </form>

      {instructors.length === 0 ? (
        <div className="demo-panel text-center">
          <p className="demo-muted">No instructors found.</p>
        </div>
      ) : (
        <>
          <div className="demo-table-shell">
            <table className="demo-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {instructors.map((instructor) => (
                  <tr key={instructor.id}>
                    <td className="font-medium">
                      {instructor.firstName} {instructor.lastName}
                    </td>
                    <td>{instructor.email}</td>
                    <td>
                      <span
                        className="demo-pill"
                        style={
                          instructor.isActive
                            ? {
                                color: 'var(--palm)',
                                borderColor:
                                  'color-mix(in oklab, var(--palm) 40%, var(--chip-line))',
                              }
                            : undefined
                        }
                      >
                        {instructor.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      {new Date(instructor.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to="/admin/instructors/$instructorId/edit"
                          params={{ instructorId: String(instructor.id) }}
                          className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                          disabled={pendingId === instructor.id}
                          onClick={() => handleToggleActive(instructor)}
                        >
                          {instructor.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="demo-muted text-sm">
              Page {page} of {totalPages} · {total} instructor
              {total === 1 ? '' : 's'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                disabled={page <= 1}
                onClick={() =>
                  navigate({ search: (prev) => ({ ...prev, page: page - 1 }) })
                }
              >
                Previous
              </button>
              <button
                type="button"
                className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                disabled={page >= totalPages}
                onClick={() =>
                  navigate({ search: (prev) => ({ ...prev, page: page + 1 }) })
                }
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {showCreateModal && (
        <Modal title="Add Instructor" onClose={() => setShowCreateModal(false)}>
          {formError && (
            <div className="demo-alert demo-alert-danger mb-5">{formError}</div>
          )}
          <UserForm
            mode="create"
            submitLabel="Create Instructor"
            pending={pending}
            onSubmit={handleCreate}
          />
        </Modal>
      )}
    </main>
  )
}
