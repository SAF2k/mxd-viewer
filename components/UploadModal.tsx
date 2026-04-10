'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface UploadModalProps {
  open: boolean
  currentPath: string
  onClose: () => void
  onUploaded: () => void
}

interface UploadFile {
  file: File
  status: 'pending' | 'uploading' | 'done' | 'error'
  error?: string
}

export function UploadModal({ open, currentPath, onClose, onUploaded }: UploadModalProps) {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      setFiles([])
      dialog.showModal()
    } else {
      dialog.close()
    }
  }, [open])

  const addFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return
    const valid: UploadFile[] = []
    for (const f of Array.from(incoming)) {
      if (/\.(mdx?|md)$/i.test(f.name)) {
        valid.push({ file: f, status: 'pending' })
      }
    }
    setFiles((prev) => [...prev, ...valid])
  }, [])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleUpload = async () => {
    if (!files.length) return
    setUploading(true)

    const pending = files.filter((f) => f.status === 'pending')

    for (const uf of pending) {
      setFiles((prev) =>
        prev.map((f) => (f.file === uf.file ? { ...f, status: 'uploading' } : f))
      )
      try {
        const form = new FormData()
        form.append('path', currentPath)
        form.append('file', uf.file)
        const res = await fetch('/api/files', { method: 'POST', body: form })
        const data = await res.json()

        if (!res.ok) throw new Error(data.error ?? 'Upload failed')

        setFiles((prev) =>
          prev.map((f) => (f.file === uf.file ? { ...f, status: 'done' } : f))
        )
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.file === uf.file
              ? { ...f, status: 'error', error: err instanceof Error ? err.message : 'Upload failed' }
              : f
          )
        )
      }
    }

    setUploading(false)

    const anyError = files.some((f) => f.status === 'error')
    if (!anyError) {
      onUploaded()
      onClose()
    } else {
      onUploaded() // refresh sidebar even on partial success
    }
  }

  const allDone = files.length > 0 && files.every((f) => f.status === 'done')
  const hasPending = files.some((f) => f.status === 'pending')

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-900 p-0 max-w-md w-full m-auto
        backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Upload files
            </h2>
            {currentPath && (
              <p className="text-xs text-slate-500 font-mono mt-0.5">into /{currentPath}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg
              text-slate-400 hover:text-slate-700 dark:hover:text-slate-200
              hover:bg-slate-100 dark:hover:bg-slate-800
              transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Drop zone */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop files here"
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
          className={[
            'border-2 border-dashed rounded-xl px-6 py-8 flex flex-col items-center gap-2',
            'cursor-pointer transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-cyan-500/50',
            dragging
              ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/20'
              : 'border-slate-200 dark:border-slate-700 hover:border-cyan-400 dark:hover:border-cyan-700',
          ].join(' ')}
        >
          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <UploadIcon />
          </div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {dragging ? 'Drop to add' : 'Drop .mdx or .md files'}
          </p>
          <p className="text-xs text-slate-400">or click to browse</p>
          <input
            ref={inputRef}
            type="file"
            accept=".mdx,.md"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {/* File list */}
        {files.length > 0 && (
          <ul className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
            {files.map((f, i) => (
              <li key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <StatusIcon status={f.status} />
                <span className="flex-1 text-sm text-slate-700 dark:text-slate-300 truncate">{f.file.name}</span>
                <span className="text-xs text-slate-400 flex-shrink-0">
                  {(f.file.size / 1024).toFixed(1)} KB
                </span>
                {f.status === 'pending' && (
                  <button
                    onClick={() => removeFile(i)}
                    className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                    aria-label="Remove file"
                  >
                    <CloseIcon />
                  </button>
                )}
                {f.error && <span className="text-xs text-red-500" title={f.error}>!</span>}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-2 px-6 pb-5">
        <button
          onClick={onClose}
          disabled={uploading}
          className="px-4 py-2 text-sm font-medium rounded-lg
            text-slate-700 dark:text-slate-300
            bg-slate-100 dark:bg-slate-800
            hover:bg-slate-200 dark:hover:bg-slate-700
            transition-colors duration-200 cursor-pointer
            disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-slate-400/50"
        >
          {allDone ? 'Done' : 'Cancel'}
        </button>
        {!allDone && (
          <button
            onClick={handleUpload}
            disabled={uploading || !hasPending}
            className="px-4 py-2 text-sm font-medium rounded-lg text-white
              bg-cyan-600 hover:bg-cyan-700
              transition-colors duration-200 cursor-pointer
              disabled:opacity-60 disabled:cursor-not-allowed
              focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            {uploading ? 'Uploading…' : `Upload ${files.filter((f) => f.status === 'pending').length} file(s)`}
          </button>
        )}
      </div>
    </dialog>
  )
}

function StatusIcon({ status }: { status: UploadFile['status'] }) {
  if (status === 'done') return (
    <svg className="w-4 h-4 text-green-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
  )
  if (status === 'error') return (
    <svg className="w-4 h-4 text-red-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
  )
  if (status === 'uploading') return (
    <svg className="w-4 h-4 text-cyan-500 flex-shrink-0 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
  )
  return (
    <svg className="w-4 h-4 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
  )
}
function UploadIcon() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
}
function CloseIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
}
