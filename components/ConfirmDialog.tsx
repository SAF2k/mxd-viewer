'use client'

import { useEffect, useRef } from 'react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) dialog.showModal()
    else dialog.close()
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={onCancel}
      className="rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-900 p-0 max-w-sm w-full m-auto
        backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 ${
          danger ? 'bg-red-100 dark:bg-red-950/40' : 'bg-amber-100 dark:bg-amber-950/40'
        }`}>
          {danger ? (
            <svg className="w-5 h-5 text-red-600 dark:text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z" />
              <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          )}
        </div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2">
          {title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      </div>
      <div className="flex justify-end gap-2 px-6 pb-5">
        <button
          onClick={onCancel}
          autoFocus
          className="px-4 py-2 text-sm font-medium rounded-lg
            text-slate-700 dark:text-slate-300
            bg-slate-100 dark:bg-slate-800
            hover:bg-slate-200 dark:hover:bg-slate-700
            transition-colors duration-200 cursor-pointer
            focus:outline-none focus:ring-2 focus:ring-slate-400/50"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className={[
            'px-4 py-2 text-sm font-medium rounded-lg text-white',
            'transition-colors duration-200 cursor-pointer',
            'focus:outline-none focus:ring-2',
            danger
              ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500/50'
              : 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500/50',
          ].join(' ')}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
