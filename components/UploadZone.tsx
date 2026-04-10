'use client'

import { useCallback, useRef, useState } from 'react'

interface UploadZoneProps {
  onFile: (content: string, filename: string) => void
}

export function UploadZone({ onFile }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadingSample, setLoadingSample] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const loadSample = async () => {
    setLoadingSample(true)
    try {
      const res = await fetch('/sample.mdx')
      const text = await res.text()
      onFile(text, 'kubernetes-setup.mdx')
    } catch {
      setError('Failed to load sample file.')
    } finally {
      setLoadingSample(false)
    }
  }

  const processFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(mdx?|txt|md)$/i)) {
      setError('Please upload a .mdx or .md file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File must be under 10 MB.')
      return
    }
    setError(null)
    const text = await file.text()
    onFile(text, file.name)
  }, [onFile])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      {/* Logo / Brand */}
      <div className="mb-10 flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-xl bg-cyan-600 flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/20">
          <DocIcon />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
          MDX Docs Viewer
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-xs text-center">
          Upload any MDX or Markdown file to render it as a clean documentation page
        </p>
      </div>

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload MDX file"
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
        className={[
          'w-full max-w-lg rounded-2xl border-2 border-dashed px-8 py-14',
          'flex flex-col items-center gap-4 cursor-pointer',
          'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50',
          dragging
            ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/30 scale-[1.01]'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-cyan-400 dark:hover:border-cyan-600 hover:bg-slate-50 dark:hover:bg-slate-800/60',
        ].join(' ')}
      >
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors duration-200 ${
          dragging ? 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
        }`}>
          <UploadIcon />
        </div>

        <div className="text-center">
          <p className="font-semibold text-slate-700 dark:text-slate-200 text-base">
            {dragging ? 'Release to upload' : 'Drop your file here'}
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
            or <span className="text-cyan-600 dark:text-cyan-400 underline underline-offset-2">browse files</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">.mdx</span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">.md</span>
          <span className="text-xs text-slate-400 dark:text-slate-600">up to 10 MB</span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".mdx,.md,.txt"
          className="hidden"
          onChange={onInputChange}
          aria-label="File input"
        />
      </div>

      {/* Error message */}
      {error && (
        <div role="alert" className="mt-4 flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60 px-4 py-2.5 rounded-lg max-w-lg w-full">
          <AlertIcon />
          {error}
        </div>
      )}

      {/* Feature list */}
      <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg w-full">
        {[
          { label: 'Syntax Highlighting', icon: <CodeIcon /> },
          { label: 'Copy Code Blocks', icon: <CopySmIcon /> },
          { label: 'Table of Contents', icon: <ListIcon /> },
          { label: 'Dark Mode', icon: <MoonSmIcon /> },
        ].map(({ label, icon }) => (
          <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <span className="text-cyan-600 dark:text-cyan-400">{icon}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{label}</span>
          </div>
        ))}
      </div>

      {/* Try sample */}
      <div className="mt-8 flex flex-col items-center gap-2">
        <button
          onClick={loadSample}
          disabled={loadingSample}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
            text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800
            bg-cyan-50 dark:bg-cyan-950/30
            hover:bg-cyan-100 dark:hover:bg-cyan-900/40
            transition-colors duration-200 cursor-pointer
            disabled:opacity-60 disabled:cursor-not-allowed
            focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        >
          <PlayIcon />
          {loadingSample ? 'Loading…' : 'Try with sample Kubernetes doc'}
        </button>
        <p className="text-xs text-slate-400 dark:text-slate-600 text-center max-w-xs">
          Supports frontmatter, GFM tables, task lists, GitHub callout alerts, and more.
        </p>
      </div>
    </div>
  )
}

function DocIcon() {
  return (
    <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}
function UploadIcon() {
  return (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </svg>
  )
}
function AlertIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}
function CodeIcon() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
}
function CopySmIcon() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
}
function ListIcon() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
}
function MoonSmIcon() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
}
function PlayIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" /></svg>
}
