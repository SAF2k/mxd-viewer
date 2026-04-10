import { notFound } from 'next/navigation'
import { stat } from 'fs/promises'
import { resolveSafePath } from '@/lib/security'
import { listDirectory } from '@/lib/fs-store'
import { FolderView } from '@/components/FolderView'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ path: string[] }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { path: segments } = await params
  return { title: segments[segments.length - 1] }
}

export default async function FolderPage({ params }: Params) {
  const { path: segments } = await params
  const relPath = segments.join('/')

  const safePath = resolveSafePath(relPath)
  if (!safePath) notFound()

  try {
    const s = await stat(safePath)
    if (!s.isDirectory()) notFound()
  } catch {
    notFound()
  }

  const entries = await listDirectory(relPath)

  return <FolderView path={relPath} entries={entries} />
}
