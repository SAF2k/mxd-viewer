import type { Frontmatter } from '@/lib/types'

interface FrontmatterHeaderProps {
  frontmatter: Frontmatter
  readingTime: string
}

const statusConfig: Record<string, { label: string; classes: string }> = {
  published: { label: 'Published', classes: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' },
  draft:     { label: 'Draft',     classes: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' },
  deprecated:{ label: 'Deprecated',classes: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' },
  archived:  { label: 'Archived',  classes: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
}

export function FrontmatterHeader({ frontmatter, readingTime }: FrontmatterHeaderProps) {
  const { title, description, author, date, tags, version, status, category } = frontmatter

  if (!title && !description) return null

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null

  return (
    <header className="not-prose mb-10 pb-8 border-b border-slate-200 dark:border-slate-700/60">
      {/* Category + status row */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {category && (
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            {category}
          </span>
        )}
        {category && (status || version) && (
          <span className="text-slate-300 dark:text-slate-600">·</span>
        )}
        {status && statusConfig[status] && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusConfig[status].classes}`}>
            {statusConfig[status].label}
          </span>
        )}
        {version && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            v{version}
          </span>
        )}
      </div>

      {/* Title */}
      {title && (
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-tight mb-4">
          {title}
        </h1>
      )}

      {/* Description */}
      {description && (
        <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
          {description}
        </p>
      )}

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-500">
        {author && (
          <span className="flex items-center gap-1.5">
            <PersonIcon />
            <span>{author}</span>
          </span>
        )}
        {formattedDate && (
          <span className="flex items-center gap-1.5">
            <CalendarIcon />
            <time dateTime={date}>{formattedDate}</time>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <ClockIcon />
          <span>{readingTime}</span>
        </span>
      </div>

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium
                bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400
                border border-slate-200 dark:border-slate-700/60"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </header>
  )
}

function PersonIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
function CalendarIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}
function ClockIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}
