'use client'

import Link from 'next/link'
import { useState } from 'react'
import { UploadModal } from './UploadModal'
import { NewFolderModal } from './NewFolderModal'
import type { FileEntry } from '@/lib/types'

interface FolderViewProps {
  path: string
  entries: FileEntry[]
}

function formatSize(bytes?: number): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(iso?: string): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export function FolderView({ path, entries }: FolderViewProps) {
  const [uploadOpen, setUploadOpen] = useState(false)
  const [newFolderOpen, setNewFolderOpen] = useState(false)

  const refresh = () => window.dispatchEvent(new Event('sidebar:refresh'))

  const dirs = entries.filter((e) => e.type === 'directory')
  const files = entries.filter((e) => e.type === 'file')
  const displayPath = path || 'All Documents'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            {displayPath === 'All Documents' ? 'All Documents' : path.split('/').pop()}
          </h1>
          {path && (
            <p className="text-xs text-slate-400 dark:text-slate-600 font-mono mt-1">/{path}</p>
          )}
          <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
            {dirs.length} folder{dirs.length !== 1 ? 's' : ''}, {files.length} file{files.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setNewFolderOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
              text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700
              hover:bg-slate-50 dark:hover:bg-slate-800
              transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <FolderPlusIcon />
            New Folder
          </button>
          <button
            onClick={() => setUploadOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
              text-white bg-cyan-600 hover:bg-cyan-700
              transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <UploadIcon />
            Upload
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <EmptyState onUpload={() => setUploadOpen(true)} onNewFolder={() => setNewFolderOpen(true)} />
      ) : (
        <div className="space-y-6">
          {/* Folders */}
          {dirs.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600 mb-3">
                Folders
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {dirs.map((entry) => (
                  <Link
                    key={entry.path}
                    href={`/folder/${entry.path}`}
                    className="group flex items-center gap-3 px-4 py-3.5 rounded-xl
                      border border-slate-200 dark:border-slate-700/60
                      bg-white dark:bg-slate-900
                      hover:border-amber-300 dark:hover:border-amber-700/60
                      hover:bg-amber-50/40 dark:hover:bg-amber-950/20
                      transition-all duration-200 cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  >
                    <FolderIcon />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                        {entry.name}
                      </p>
                      {entry.children !== undefined && (
                        <p className="text-xs text-slate-400 dark:text-slate-600 mt-0.5">
                          {entry.children.length} item{entry.children.length !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                    <ChevronIcon />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Files */}
          {files.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600 mb-3">
                Files
              </h2>
              <div className="border border-slate-200 dark:border-slate-700/60 rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                  <thead className="bg-slate-50 dark:bg-slate-800/40">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Name</th>
                      <th className="hidden sm:table-cell px-4 py-2.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Modified</th>
                      <th className="hidden sm:table-cell px-4 py-2.5 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Size</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {files.map((entry) => (
                      <tr key={entry.path} className="group hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3">
                          <Link
                            href={`/docs/${entry.path}`}
                            className="flex items-center gap-2.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50 rounded"
                          >
                            <FileIcon />
                            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-cyan-700 dark:group-hover:text-cyan-400 transition-colors">
                              {entry.name.replace(/\.mdx?$/, '')}
                            </span>
                            <span className="text-xs text-slate-400 font-mono">.{entry.name.split('.').pop()}</span>
                          </Link>
                        </td>
                        <td className="hidden sm:table-cell px-4 py-3 text-sm text-slate-500 dark:text-slate-500 whitespace-nowrap">
                          {formatDate(entry.mtime)}
                        </td>
                        <td className="hidden sm:table-cell px-4 py-3 text-sm text-slate-500 dark:text-slate-500 text-right whitespace-nowrap">
                          {formatSize(entry.size)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      <UploadModal
        open={uploadOpen}
        currentPath={path}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => { refresh(); window.location.reload() }}
      />
      <NewFolderModal
        open={newFolderOpen}
        currentPath={path}
        onClose={() => setNewFolderOpen(false)}
        onCreated={() => { refresh(); window.location.reload() }}
      />
    </div>
  )
}

function EmptyState({ onUpload, onNewFolder }: { onUpload: () => void; onNewFolder: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-5">
        <EmptyFolderIcon />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2">This folder is empty</h3>
      <p className="text-sm text-slate-500 dark:text-slate-500 mb-6 max-w-xs">
        Upload MDX files or create subfolders to organize your docs
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={onNewFolder}
          className="px-4 py-2 text-sm font-medium rounded-lg
            text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700
            hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          New folder
        </button>
        <button
          onClick={onUpload}
          className="px-4 py-2 text-sm font-medium rounded-lg text-white bg-cyan-600 hover:bg-cyan-700 transition-colors cursor-pointer"
        >
          Upload files
        </button>
      </div>
    </div>
  )
}

function FolderIcon() {
  return <svg className="w-5 h-5 text-amber-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
}
function FileIcon() {
  return <svg className="w-4 h-4 text-cyan-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
}
function ChevronIcon() {
  return <svg className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-amber-400 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
}
function FolderPlusIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /><line x1="12" y1="11" x2="12" y2="17" /><line x1="9" y1="14" x2="15" y2="14" /></svg>
}
function UploadIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
}
function EmptyFolderIcon() {
  return <svg className="w-8 h-8 text-slate-400 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
}
