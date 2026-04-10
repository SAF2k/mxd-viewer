import { listDirectory } from '@/lib/fs-store'
import { FolderView } from '@/components/FolderView'
import type { FileEntry } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'All Documents' }

export default async function Home() {
  let entries: FileEntry[] = []
  try {
    entries = await listDirectory('')
  } catch {
    entries = []
  }

  return <FolderView path="" entries={entries} />
}
