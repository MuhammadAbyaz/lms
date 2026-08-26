import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import Modal from '#/components/Modal'
import UserForm from '#/components/UserForm'
import { getCurrentAdminActor } from '#/lib/current-actor'
import type { UserFormInput } from '#/lib/user-validation'
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from '#/server/students'

const PAGE_SIZE = 10

type StudentsSearch = {
  q?: string
  page?: number
}

type Student = Awaited<ReturnType<typeof getStudents>>['students'][number]

export const Route = createFileRoute('/admin/students/')({
  component: AdminStudentsPage,
  validateSearch: (search: Record<string, unknown>): StudentsSearch => ({
    q: typeof search.q === 'string' && search.q ? search.q : undefined,
    page: search.page ? Math.max(1, Number(search.page) || 1) : undefined,
  }),
  loaderDeps: ({ search }) => ({ q: search.q, page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const actor = await getCurrentAdminActor()
    const result = await getStudents({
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

function AdminStudentsPage() {
  const router = useRouter()
  const navigate = useNavigate({ from: Route.fullPath })
  const search = Route.useSearch()
  const { actor, students, total, limit, offset } = Route.useLoaderData()

  const [searchInput, setSearchInput] = useState(search.q ?? '')
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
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
    setEditingStudent(null)
    setFormError(null)
    setModalMode('create')
  }

  function openEditModal(student: Student) {
    setEditingStudent(student)
    setFormError(null)
    setModalMode('edit')
  }

  function closeModal() {
    setModalMode(null)
    setEditingStudent(null)
    setFormError(null)
  }

  async function handleCreate(input: UserFormInput) {
    setPending(true)
    setFormError(null)
    try {
      const result = await createStudent({
        data: {
          actorId: actor.id,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          bio: input.bio || undefined,
          avatarUrl: input.avatarUrl || undefined,
        },
      })
      closeModal()
      setBanner(
        `Student created. Temporary password: ${result.temporaryPassword}`,
      )
      router.invalidate()
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Failed to create student.',
      )
    } finally {
      setPending(false)
    }
  }

  async function handleUpdate(input: UserFormInput) {
    if (!editingStudent) return
    setPending(true)
    setFormError(null)
    try {
      await updateStudent({
        data: {
          actorId: actor.id,
          studentId: editingStudent.id,
          firstName: input.firstName,
          lastName: input.lastName,
          bio: input.bio,
          avatarUrl: input.avatarUrl,
        },
      })
      closeModal()
      router.invalidate()
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Failed to update student.',
      )
    } finally {
      setPending(false)
    }
  }

  async function handleToggleActive(student: Student) {
    setPendingId(student.id)
    setBanner(null)
    try {
      await updateStudent({
        data: {
          actorId: actor.id,
          studentId: student.id,
          isActive: !student.isActive,
        },
      })
      router.invalidate()
    } finally {
      setPendingId(null)
    }
  }

  async function handleDelete(student: Student) {
    if (
      !window.confirm(
        `Permanently delete ${student.firstName} ${student.lastName}? This cannot be undone.`,
      )
    )
      return
    setPendingId(student.id)
    setBanner(null)
    try {
      await deleteStudent({
        data: { actorId: actor.id, studentId: student.id },
      })
      router.invalidate()
    } catch (error) {
      setBanner(
        error instanceof Error ? error.message : 'Failed to delete student.',
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <main className="demo-page demo-page-wide">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="island-kicker mb-2">Admin</p>
          <h1 className="demo-title">Student Management</h1>
          <p className="demo-muted mt-2 max-w-xl text-sm">
            Search, create, and manage student accounts.
          </p>
        </div>
        <button
          type="button"
          className="demo-button whitespace-nowrap"
          onClick={openCreateModal}
        >
          + Add Student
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
          aria-label="Search students"
        />
        <button
          type="submit"
          className="demo-button demo-button-secondary whitespace-nowrap"
        >
          Search
        </button>
      </form>

      {students.length === 0 ? (
        <div className="demo-panel text-center">
          <p className="demo-muted">No students found.</p>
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
                {students.map((student) => (
                  <tr key={student.id}>
                    <td className="font-medium">
                      {student.firstName} {student.lastName}
                    </td>
                    <td>{student.email}</td>
                    <td>
                      <span
                        className="demo-pill"
                        style={
                          student.isActive
                            ? {
                                color: 'var(--palm)',
                                borderColor:
                                  'color-mix(in oklab, var(--palm) 40%, var(--chip-line))',
                              }
                            : undefined
                        }
                      >
                        {student.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(student.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                          onClick={() => openEditModal(student)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="demo-button demo-button-secondary !px-3 !py-1.5 !text-xs"
                          disabled={pendingId === student.id}
                          onClick={() => handleToggleActive(student)}
                        >
                          {student.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          className="demo-button demo-button-danger !px-3 !py-1.5 !text-xs"
                          disabled={pendingId === student.id}
                          onClick={() => handleDelete(student)}
                        >
                          Delete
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
              Page {page} of {totalPages} · {total} student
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

      {modalMode && (
        <Modal
          title={modalMode === 'create' ? 'Add Student' : 'Edit Student'}
          onClose={closeModal}
        >
          {formError && (
            <div className="demo-alert demo-alert-danger mb-5">{formError}</div>
          )}
          <UserForm
            mode={modalMode}
            initialValues={
              editingStudent
                ? {
                    email: editingStudent.email,
                    firstName: editingStudent.firstName,
                    lastName: editingStudent.lastName,
                    bio: editingStudent.bio ?? '',
                    avatarUrl: editingStudent.avatarUrl ?? '',
                  }
                : undefined
            }
            submitLabel={
              modalMode === 'create' ? 'Create Student' : 'Save Changes'
            }
            pending={pending}
            onSubmit={modalMode === 'create' ? handleCreate : handleUpdate}
          />
        </Modal>
      )}
    </main>
  )
}
