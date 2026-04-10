'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { SearchResult } from '@/lib/types'

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState(false)
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      setQuery('')
      setResults([])
      setSelected(0)
      setFetchError(false)
      dialog.showModal()
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      dialog.close()
    }
  }, [open])

  // Keyboard shortcut Cmd+K / Ctrl+K handled by parent (AppShell)

  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) { setResults([]); setFetchError(false); return }
    setLoading(true)
    setFetchError(false)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults(data.results ?? [])
      setSelected(0)
    } catch {
      setFetchError(true)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value
    setQuery(q)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(q), 200)
  }

  const navigate = (path: string) => {
    router.push(`/docs/${path}`)
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter' && results[selected]) {
      navigate(results[selected].path)
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-900 p-0 w-full max-w-lg m-auto mt-[10vh]
        backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
    >
      <div onKeyDown={handleKeyDown}>
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <SearchIcon />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInput}
            placeholder="Search documents…"
            className="flex-1 text-sm bg-transparent text-slate-900 dark:text-slate-100
              placeholder:text-slate-400 focus:outline-none"
          />
          {loading && <SpinnerIcon />}
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-xs font-mono
            border border-slate-200 dark:border-slate-700 rounded
            text-slate-400 dark:text-slate-600">Esc</kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {fetchError && (
            <p className="text-sm text-red-500 dark:text-red-400 text-center py-8">
              Search unavailable — make sure the server is running.
            </p>
          )}
          {!fetchError && results.length === 0 && query.trim().length >= 2 && !loading && (
            <p className="text-sm text-slate-400 dark:text-slate-600 text-center py-8">
              No results for &quot;{query}&quot;
            </p>
          )}
          {!fetchError && results.length === 0 && query.trim().length < 2 && (
            <p className="text-xs text-slate-400 dark:text-slate-600 text-center py-6">
              Type at least 2 characters to search
            </p>
          )}
          {!fetchError && results.map((r, i) => (
            <button
              key={r.path}
              onClick={() => navigate(r.path)}
              className={[
                'w-full flex flex-col gap-0.5 px-4 py-3 text-left transition-colors cursor-pointer',
                'focus:outline-none border-b border-slate-50 dark:border-slate-800/60 last:border-0',
                i === selected
                  ? 'bg-cyan-50 dark:bg-cyan-950/30'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40',
              ].join(' ')}
            >
              <div className="flex items-center gap-2">
                {r.matchType === 'filename' ? <FileIcon /> : <DocIcon />}
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                  {r.name.replace(/\.mdx?$/, '')}
                </span>
                {r.matchType === 'filename' && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 flex-shrink-0">
                    name
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono truncate pl-5">
                {r.path}
              </span>
              {r.matchType === 'content' && (
                <span className="text-xs text-slate-500 dark:text-slate-500 pl-5 line-clamp-1">
                  {r.snippet}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4">
          <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-600">
            <kbd className="px-1 border border-slate-200 dark:border-slate-700 rounded text-[10px]">↑↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-600">
            <kbd className="px-1 border border-slate-200 dark:border-slate-700 rounded text-[10px]">↵</kbd>
            open
          </span>
        </div>
      </div>
    </dialog>
  )
}

function SearchIcon() {
  return <svg className="w-4 h-4 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
}
function SpinnerIcon() {
  return <svg className="w-4 h-4 text-slate-400 animate-spin flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
}
function FileIcon() {
  return <svg className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
}
function DocIcon() {
  return <svg className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
}
