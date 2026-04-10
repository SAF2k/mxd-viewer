import type { ReactNode, ReactElement } from 'react'

type CalloutType = 'note' | 'tip' | 'warning' | 'important' | 'caution' | 'danger'

interface CalloutProps {
  type: CalloutType
  children: ReactNode
}

const calloutConfig: Record<CalloutType, {
  icon: () => ReactElement
  label: string
  classes: string
  iconClasses: string
  labelClasses: string
}> = {
  note: {
    label: 'Note',
    classes: 'bg-blue-50 border-blue-300 dark:bg-blue-950/40 dark:border-blue-700/60',
    iconClasses: 'text-blue-600 dark:text-blue-400',
    labelClasses: 'text-blue-800 dark:text-blue-300',
    icon: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
  },
  tip: {
    label: 'Tip',
    classes: 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700/60',
    iconClasses: 'text-emerald-600 dark:text-emerald-400',
    labelClasses: 'text-emerald-800 dark:text-emerald-300',
    icon: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z" />
        <path d="M9 21h6M10 17h4" />
      </svg>
    ),
  },
  warning: {
    label: 'Warning',
    classes: 'bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-700/60',
    iconClasses: 'text-amber-600 dark:text-amber-400',
    labelClasses: 'text-amber-800 dark:text-amber-300',
    icon: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  important: {
    label: 'Important',
    classes: 'bg-purple-50 border-purple-300 dark:bg-purple-950/40 dark:border-purple-700/60',
    iconClasses: 'text-purple-600 dark:text-purple-400',
    labelClasses: 'text-purple-800 dark:text-purple-300',
    icon: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  caution: {
    label: 'Caution',
    classes: 'bg-orange-50 border-orange-300 dark:bg-orange-950/40 dark:border-orange-700/60',
    iconClasses: 'text-orange-600 dark:text-orange-400',
    labelClasses: 'text-orange-800 dark:text-orange-300',
    icon: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  danger: {
    label: 'Danger',
    classes: 'bg-red-50 border-red-300 dark:bg-red-950/40 dark:border-red-700/60',
    iconClasses: 'text-red-600 dark:text-red-400',
    labelClasses: 'text-red-800 dark:text-red-300',
    icon: () => (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
  },
}

export function Callout({ type, children }: CalloutProps) {
  const config = calloutConfig[type] ?? calloutConfig.note
  const Icon = config.icon

  return (
    <div className={`my-6 rounded-lg border-l-4 border px-4 py-3.5 not-prose ${config.classes}`}>
      <div className={`flex items-center gap-2 mb-2 ${config.iconClasses}`}>
        <Icon />
        <span className={`text-sm font-semibold uppercase tracking-wide ${config.labelClasses}`}>
          {config.label}
        </span>
      </div>
      <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 [&_a]:underline [&_a]:text-inherit [&_code]:bg-white/60 [&_code]:dark:bg-black/20 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono">
        {children}
      </div>
    </div>
  )
}

export function parseCalloutType(text: string): CalloutType | null {
  const match = text.match(/^\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION|DANGER)\]/)
  if (!match) return null
  return match[1].toLowerCase() as CalloutType
}
