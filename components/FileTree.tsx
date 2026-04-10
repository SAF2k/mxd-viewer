'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { FileEntry } from '@/lib/types'

interface FileTreeProps {
  entries: FileEntry[]
  depth?: number
  onRename: (entry: FileEntry) => void
  onDelete: (entry: FileEntry) => void
}

export function FileTree({ entries, depth = 0, onRename, onDelete }: FileTreeProps) {
  if (!entries.length) return null

  return (
    <ul className="w-full">
      {entries.map((entry) => (
        <TreeItem
          key={entry.path}
          entry={entry}
          depth={depth}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

interface TreeItemProps {
  entry: FileEntry
  depth: number
  onRename: (entry: FileEntry) => void
  onDelete: (entry: FileEntry) => void
}

function TreeItem({ entry, depth, onRename, onDelete }: TreeItemProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(() => {
    if (typeof window === 'undefined') return depth < 1
    const key = `tree-open:${entry.path}`
    const saved = localStorage.getItem(key)
    return saved === null ? depth < 1 : saved === 'true'
  })

  const isActive =
    entry.type === 'file' &&
    pathname === `/docs/${entry.path}` || pathname === `/${entry.path}`

  const toggleFolder = () => {
    const next = !open
    setOpen(next)
    localStorage.setItem(`tree-open:${entry.path}`, String(next))
  }

  const indentStyle = { paddingLeft: `${0.5 + depth * 0.875}rem` }

  const rowBase = [
    'group flex items-center gap-0 rounded-md',
    'transition-colors duration-150',
    'hover:bg-slate-100 dark:hover:bg-slate-800/60',
  ].join(' ')

  return (
    <li>
      {entry.type === 'directory' ? (
        <>
          {/* Outer div acts as the hover group; button + action-btns are siblings */}
          <div className={rowBase}>
            <button
              onClick={toggleFolder}
              className={[
                'flex flex-1 items-center gap-1.5 py-1 text-sm min-w-0',
                'text-slate-600 dark:text-slate-400',
                'hover:text-slate-900 dark:hover:text-slate-100',
                'cursor-pointer focus:outline-none focus:ring-1 focus:ring-inset focus:ring-cyan-500/50 rounded-md',
              ].join(' ')}
              style={indentStyle}
              aria-expanded={open}
            >
              <span className={`flex-shrink-0 transition-transform duration-150 text-slate-400 ${open ? 'rotate-90' : ''}`}>
                <ChevronIcon />
              </span>
              <FolderIcon open={open} />
              <span className="flex-1 truncate text-left font-medium">{entry.name}</span>
            </button>
            {/* Action buttons sit outside the toggle button — no nested <button> */}
            <span className="hidden group-hover:flex items-center gap-0.5 pr-1 flex-shrink-0">
              <ActionBtn label="Rename" onClick={() => onRename(entry)}>
                <PencilIcon />
              </ActionBtn>
              <ActionBtn label="Delete" onClick={() => onDelete(entry)} danger>
                <TrashIcon />
              </ActionBtn>
            </span>
          </div>

          {open && entry.children && (
            <FileTree
              entries={entry.children}
              depth={depth + 1}
              onRename={onRename}
              onDelete={onDelete}
            />
          )}
        </>
      ) : (
        /* File row: Link + action buttons in a sibling flex wrapper */
        <div className={[
          rowBase,
          isActive
            ? 'bg-cyan-50 dark:bg-cyan-950/50'
            : '',
        ].join(' ')}>
          <Link
            href={`/docs/${entry.path}`}
            className={[
              'flex flex-1 items-center gap-1.5 py-1 text-sm min-w-0',
              'transition-colors duration-150 cursor-pointer',
              'focus:outline-none focus:ring-1 focus:ring-inset focus:ring-cyan-500/50 rounded-md',
              isActive
                ? 'text-cyan-700 dark:text-cyan-300 font-medium'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
            ].join(' ')}
            style={indentStyle}
          >
            <span className="flex-shrink-0 w-3.5" />
            <FileIcon active={isActive} />
            <span className="flex-1 truncate">{entry.name.replace(/\.mdx?$/, '')}</span>
          </Link>
          <span className="hidden group-hover:flex items-center gap-0.5 pr-1 flex-shrink-0">
            <ActionBtn label="Rename" onClick={() => onRename(entry)}>
              <PencilIcon />
            </ActionBtn>
            <ActionBtn label="Delete" onClick={() => onDelete(entry)} danger>
              <TrashIcon />
            </ActionBtn>
          </span>
        </div>
      )}
    </li>
  )
}

function ActionBtn({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string
  onClick: (e: React.MouseEvent) => void
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={[
        'w-5 h-5 flex items-center justify-center rounded transition-colors duration-150 cursor-pointer',
        danger
          ? 'hover:text-red-500 dark:hover:text-red-400'
          : 'hover:text-cyan-600 dark:hover:text-cyan-400',
        'text-slate-400 dark:text-slate-600',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function ChevronIcon() {
  return (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}
function FolderIcon({ open }: { open: boolean }) {
  return open ? (
    <svg className="w-3.5 h-3.5 flex-shrink-0 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  ) : (
    <svg className="w-3.5 h-3.5 flex-shrink-0 text-amber-400/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  )
}
function FileIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-3.5 h-3.5 flex-shrink-0 ${active ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  )
}
function PencilIcon() {
  return (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}
function TrashIcon() {
  return (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
    </svg>
  )
}
