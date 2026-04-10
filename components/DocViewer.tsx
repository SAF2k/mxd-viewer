'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { copyToClipboard } from '@/lib/clipboard'
import { TableOfContents } from './TableOfContents'
import { FrontmatterHeader } from './FrontmatterHeader'
import { MDXRenderer } from './MDXRenderer'
import { ReadingProgress } from './ReadingProgress'
import { ConfirmDialog } from './ConfirmDialog'
import type { ParsedDoc } from '@/lib/types'

interface DocViewerProps {
  doc: ParsedDoc
  filename: string
  filePath: string
}

export function DocViewer({ doc, filename, filePath }: DocViewerProps) {
  const router = useRouter()
  const [tocOpen, setTocOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Parent path for breadcrumb
  const segments = filePath.split('/')
  const parentPath = segments.length > 1 ? segments.slice(0, -1).join('/') : ''

  // Close mobile TOC on scroll
  useEffect(() => {
    const handler = () => setTocOpen(false)
    if (tocOpen) window.addEventListener('scroll', handler, { once: true })
    return () => window.removeEventListener('scroll', handler)
  }, [tocOpen])

  const handleCopyAll = async () => {
    const raw = `---\n${Object.entries(doc.frontmatter)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : v}`)
      .join('\n')}\n---\n\n${doc.content}`
    await copyToClipboard(raw)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await fetch(`/api/files/${filePath}`, { method: 'DELETE' })
      window.dispatchEvent(new Event('sidebar:refresh'))
      router.push(parentPath ? `/folder/${parentPath}` : '/')
    } finally {
      setDeleting(false)
      setDeleteOpen(false)
    }
  }

  return (
    <>
      <ReadingProgress />

      {/* ── Inline doc toolbar (below the AppShell navbar) ── */}
      <div className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm print:hidden">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-4">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm min-w-0">
            <Link href="/" className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors flex-shrink-0">
              Docs
            </Link>
            {segments.slice(0, -1).map((seg, i) => {
              const crumbPath = segments.slice(0, i + 1).join('/')
              return (
                <span key={crumbPath} className="flex items-center gap-1 flex-shrink-0">
                  <ChevronIcon />
                  <Link href={`/folder/${crumbPath}`} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors truncate max-w-[120px]">
                    {seg}
                  </Link>
                </span>
              )
            })}
            <span className="flex items-center gap-1 min-w-0">
              <ChevronIcon />
              <span className="text-slate-700 dark:text-slate-300 font-medium truncate">
                {filename.replace(/\.mdx?$/, '')}
              </span>
            </span>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-0.5 flex-shrink-0">
            {/* Mobile TOC */}
            {doc.toc.length > 0 && (
              <IconBtn
                label="Toggle table of contents"
                onClick={() => setTocOpen((o) => !o)}
                className="xl:hidden"
              >
                <TocIcon />
              </IconBtn>
            )}
            <IconBtn label={copied ? 'Copied!' : 'Copy source'} onClick={handleCopyAll}>
              {copied ? <CheckIcon /> : <CopyIcon />}
            </IconBtn>
            <IconBtn label="Print document" onClick={() => window.print()}>
              <PrintIcon />
            </IconBtn>
            <IconBtn label="Delete document" onClick={() => setDeleteOpen(true)} danger>
              <TrashIcon />
            </IconBtn>
          </div>
        </div>

        {/* Mobile TOC drawer */}
        {tocOpen && doc.toc.length > 0 && (
          <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 max-h-60 overflow-y-auto">
            <TableOfContents toc={doc.toc} />
          </div>
        )}
      </div>

      {/* ── Main layout ── */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-12 py-10">
          {/* Content */}
          <article className="flex-1 min-w-0">
            <FrontmatterHeader frontmatter={doc.frontmatter} readingTime={doc.readingTime} />
            <MDXRenderer content={doc.content} />

            {/* Footer */}
            <footer className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-700/60 print:hidden">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <Link
                  href={parentPath ? `/folder/${parentPath}` : '/'}
                  className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400
                    hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                >
                  <BackIcon />
                  {parentPath ? `Back to ${parentPath.split('/').pop()}` : 'All documents'}
                </Link>
                <p className="text-xs text-slate-400 dark:text-slate-600">
                  {doc.readingTime}
                </p>
              </div>
            </footer>
          </article>

          {/* Desktop TOC */}
          {doc.toc.length > 0 && (
            <aside className="hidden xl:block w-60 flex-shrink-0 print:hidden">
              <div className="sticky top-24">
                <TableOfContents toc={doc.toc} />
              </div>
            </aside>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this document?"
        description={`"${filename}" will be permanently deleted and cannot be recovered.`}
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  )
}

function IconBtn({
  label, onClick, children, danger = false, className = ''
}: {
  label: string; onClick: () => void; children: React.ReactNode; danger?: boolean; className?: string
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={[
        'w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 cursor-pointer',
        'focus:outline-none focus:ring-2 focus:ring-cyan-500/50',
        danger
          ? 'text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function ChevronIcon() {
  return <svg className="w-3 h-3 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
}
function TocIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="21" y2="12" /><line x1="9" y1="18" x2="21" y2="18" /></svg>
}
function CopyIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
}
function CheckIcon() {
  return <svg className="w-4 h-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
}
function PrintIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
}
function TrashIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
}
function BackIcon() {
  return <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
}
