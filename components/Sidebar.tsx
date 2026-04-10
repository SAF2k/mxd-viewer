'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FileTree } from './FileTree'
import { NewFolderModal } from './NewFolderModal'
import { UploadModal } from './UploadModal'
import { RenameModal } from './RenameModal'
import { ConfirmDialog } from './ConfirmDialog'
import type { FileEntry } from '@/lib/types'

interface SidebarProps {
  onCloseMobile?: () => void
}

export function Sidebar({ onCloseMobile }: SidebarProps) {
  const router = useRouter()
  const [tree, setTree] = useState<FileEntry[]>([])
  const [loading, setLoading] = useState(true)

  // Modal states
  const [uploadOpen, setUploadOpen] = useState(false)
  const [newFolderOpen, setNewFolderOpen] = useState(false)
  const [renameEntry, setRenameEntry] = useState<FileEntry | null>(null)
  const [deleteEntry, setDeleteEntry] = useState<FileEntry | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchTree = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/files?tree=true')
      const data = await res.json()
      setTree(data.entries ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTree()
    // Listen for refresh events dispatched by other components
    const handler = () => fetchTree()
    window.addEventListener('sidebar:refresh', handler)
    return () => window.removeEventListener('sidebar:refresh', handler)
  }, [fetchTree])

  const handleDelete = async () => {
    if (!deleteEntry) return
    setDeleteLoading(true)
    try {
      await fetch(`/api/files/${deleteEntry.path}`, { method: 'DELETE' })
      // If we were viewing the deleted file, go home
      if (window.location.pathname.includes(deleteEntry.path)) {
        router.push('/')
      }
      await fetchTree()
    } finally {
      setDeleteLoading(false)
      setDeleteEntry(null)
    }
  }

  const handleRenamed = async () => {
    await fetchTree()
    window.dispatchEvent(new Event('sidebar:refresh'))
  }

  return (
    <>
      <aside className="flex flex-col h-full w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Brand header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-cyan-500/50 rounded"
            onClick={onCloseMobile}
          >
            <div className="w-7 h-7 rounded-lg bg-cyan-600 flex items-center justify-center flex-shrink-0 shadow-sm">
              <LogoIcon />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-cyan-700 dark:group-hover:text-cyan-400 transition-colors">
              MDX Docs
            </span>
          </Link>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="w-7 h-7 flex items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close sidebar"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
          <button
            onClick={() => setUploadOpen(true)}
            className="flex items-center gap-1.5 flex-1 px-2 py-1.5 rounded-md text-xs font-medium
              text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100
              hover:bg-slate-200 dark:hover:bg-slate-800
              transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            title="Upload file"
          >
            <UploadIcon />
            Upload
          </button>
          <button
            onClick={() => setNewFolderOpen(true)}
            className="flex items-center gap-1.5 flex-1 px-2 py-1.5 rounded-md text-xs font-medium
              text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100
              hover:bg-slate-200 dark:hover:bg-slate-800
              transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            title="New folder"
          >
            <FolderPlusIcon />
            New Folder
          </button>
        </div>

        {/* File tree */}
        <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Document tree">
          {loading ? (
            <div className="flex flex-col gap-1.5 p-2">
              {(['72%', '55%', '88%', '65%', '80%', '60%'] as const).map((w, i) => (
                <div
                  key={i}
                  className="h-6 rounded bg-slate-200 dark:bg-slate-800 animate-pulse"
                  style={{ width: w, opacity: 1 - i * 0.12 }}
                />
              ))}
            </div>
          ) : tree.length === 0 ? (
            <div className="text-center py-8 px-4">
              <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3">
                <EmptyIcon />
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-500 mb-1">No documents yet</p>
              <p className="text-xs text-slate-400 dark:text-slate-600">Upload a .mdx file to get started</p>
            </div>
          ) : (

            <FileTree
              entries={tree}
              onRename={setRenameEntry}
              onDelete={setDeleteEntry}
            />
          )}
        </nav>

        {/* Footer */}
        <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
          <p className="text-xs text-slate-400 dark:text-slate-600 text-center">
            {tree.reduce(countFiles, 0)} files
          </p>
        </div>
      </aside>

      {/* Modals */}
      <UploadModal
        open={uploadOpen}
        currentPath=""
        onClose={() => setUploadOpen(false)}
        onUploaded={fetchTree}
      />
      <NewFolderModal
        open={newFolderOpen}
        currentPath=""
        onClose={() => setNewFolderOpen(false)}
        onCreated={fetchTree}
      />
      <RenameModal
        entry={renameEntry}
        onClose={() => setRenameEntry(null)}
        onRenamed={handleRenamed}
      />
      <ConfirmDialog
        open={!!deleteEntry}
        title={`Delete ${deleteEntry?.type === 'directory' ? 'folder' : 'file'}?`}
        description={
          deleteEntry?.type === 'directory'
            ? `"${deleteEntry.name}" and all its contents will be permanently deleted.`
            : `"${deleteEntry?.name}" will be permanently deleted.`
        }
        confirmLabel={deleteLoading ? 'Deleting…' : 'Delete'}
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteEntry(null)}
      />
    </>
  )
}

function countFiles(acc: number, entry: FileEntry): number {
  if (entry.type === 'file') return acc + 1
  if (entry.children) return entry.children.reduce(countFiles, acc)
  return acc
}

function LogoIcon() {
  return (
    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  )
}
function CloseIcon() {
  return <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
}
function UploadIcon() {
  return <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
}
function FolderPlusIcon() {
  return <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /><line x1="12" y1="11" x2="12" y2="17" /><line x1="9" y1="14" x2="15" y2="14" /></svg>
}
function EmptyIcon() {
  return <svg className="w-5 h-5 text-slate-400 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
}
