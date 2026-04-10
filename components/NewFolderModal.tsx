'use client'

import { useEffect, useRef, useState } from 'react'

interface NewFolderModalProps {
  open: boolean
  currentPath: string
  onClose: () => void
  onCreated: (path: string) => void
}

export function NewFolderModal({ open, currentPath, onClose, onCreated }: NewFolderModalProps) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      setName('')
      setError(null)
      dialog.showModal()
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      dialog.close()
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError(null)

    const folderPath = currentPath ? `${currentPath}/${name.trim()}` : name.trim()

    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: folderPath }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Create failed')

      onCreated(data.path)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-900 p-0 max-w-sm w-full m-auto
        backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit}>
        <div className="p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
            New folder
          </h2>
          {currentPath && (
            <p className="text-xs text-slate-500 dark:text-slate-500 mb-4 font-mono">
              in /{currentPath}
            </p>
          )}
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 mt-4">
            Folder name
          </label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm
              border border-slate-200 dark:border-slate-700
              bg-white dark:bg-slate-800
              text-slate-900 dark:text-slate-100
              placeholder:text-slate-400
              focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500"
            placeholder="e.g. infrastructure"
            disabled={loading}
            autoComplete="off"
            pattern="[a-zA-Z0-9_\-]+"
          />
          <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-600">
            Letters, numbers, hyphens, and underscores only
          </p>
          {error && (
            <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>
          )}
        </div>
        <div className="flex justify-end gap-2 px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium rounded-lg
              text-slate-700 dark:text-slate-300
              bg-slate-100 dark:bg-slate-800
              hover:bg-slate-200 dark:hover:bg-slate-700
              transition-colors duration-200 cursor-pointer
              disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-slate-400/50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="px-4 py-2 text-sm font-medium rounded-lg text-white
              bg-cyan-600 hover:bg-cyan-700
              transition-colors duration-200 cursor-pointer
              disabled:opacity-60 disabled:cursor-not-allowed
              focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            {loading ? 'Creating…' : 'Create folder'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
