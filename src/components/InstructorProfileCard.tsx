type InstructorProfile = {
  id: number
  firstName: string
  lastName: string
  bio: string | null
  avatarUrl: string | null
}

type InstructorProfileCardProps = {
  instructor: InstructorProfile
}

export default function InstructorProfileCard({
  instructor,
}: InstructorProfileCardProps) {
  const fullName = `${instructor.firstName} ${instructor.lastName}`
  const initials =
    `${instructor.firstName[0]}${instructor.lastName[0]}`.toUpperCase()

  return (
    <section className="demo-card flex gap-4" aria-label="Instructor profile">
      {instructor.avatarUrl ? (
        <img
          src={instructor.avatarUrl}
          alt={fullName}
          className="h-16 w-16 flex-shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full text-lg font-bold text-[var(--sea-ink)]"
          style={{
            background:
              'color-mix(in oklab, var(--lagoon) 28%, var(--surface-strong))',
          }}
          aria-hidden="true"
        >
          {initials}
        </span>
      )}
      <div className="min-w-0">
        <p className="island-kicker mb-1">Instructor</p>
        <h3 className="demo-section-title">{fullName}</h3>
        {instructor.bio && (
          <p className="demo-muted mt-1.5 text-sm">{instructor.bio}</p>
        )}
      </div>
    </section>
  )
}
