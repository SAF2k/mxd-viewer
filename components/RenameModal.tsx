'use client'

import { useEffect, useRef, useState } from 'react'
import type { FileEntry } from '@/lib/types'

interface RenameModalProps {
  entry: FileEntry | null
  onClose: () => void
  onRenamed: (oldPath: string, newPath: string) => void
}

export function RenameModal({ entry, onClose, onRenamed }: RenameModalProps) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (entry) {
      setName(entry.name)
      setError(null)
      dialog.showModal()
      setTimeout(() => inputRef.current?.select(), 50)
    } else {
      dialog.close()
    }
  }, [entry])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!entry || !name.trim() || name === entry.name) { onClose(); return }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/files/${entry.path}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newName: name.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Rename failed')

      onRenamed(entry.path, data.path)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rename failed')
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
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Rename {entry?.type === 'directory' ? 'folder' : 'file'}
          </h2>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            New name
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
            placeholder="Enter name"
            disabled={loading}
            autoComplete="off"
          />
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
            disabled={loading || !name.trim() || name === entry?.name}
            className="px-4 py-2 text-sm font-medium rounded-lg text-white
              bg-cyan-600 hover:bg-cyan-700
              transition-colors duration-200 cursor-pointer
              disabled:opacity-60 disabled:cursor-not-allowed
              focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            {loading ? 'Renaming…' : 'Rename'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
