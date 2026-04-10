import fs from 'fs/promises'
import path from 'path'
import { DATA_DIR, resolveSafePath, toRelativePath, isMdxFile } from './security'

export interface FileEntry {
  name: string
  /** Path relative to DATA_DIR, forward slashes */
  path: string
  type: 'file' | 'directory'
  size?: number
  mtime?: string
  children?: FileEntry[]
}

/** Ensure the data directory exists */
export async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
}

/** List one level of a directory. Returns sorted entries (dirs first). */
export async function listDirectory(relDir: string): Promise<FileEntry[]> {
  await ensureDataDir()
  const fullPath = resolveSafePath(relDir)
  if (!fullPath) throw new Error('Invalid path')

  let entries
  try {
    entries = await fs.readdir(fullPath, { withFileTypes: true })
  } catch {
    throw new Error('Directory not found')
  }

  const result: FileEntry[] = []

  for (const entry of entries) {
    // Skip hidden files/dirs
    if (entry.name.startsWith('.')) continue

    const relPath = relDir
      ? `${relDir}/${entry.name}`
      : entry.name

    if (entry.isDirectory()) {
      result.push({ name: entry.name, path: relPath, type: 'directory' })
    } else if (isMdxFile(entry.name)) {
      const stat = await fs.stat(path.join(fullPath, entry.name))
      result.push({
        name: entry.name,
        path: relPath,
        type: 'file',
        size: stat.size,
        mtime: stat.mtime.toISOString(),
      })
    }
  }

  return result.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  })
}

/** Recursively build the full file tree (up to maxDepth levels). */
export async function getFileTree(
  relDir: string = '',
  depth = 0,
  maxDepth = 6,
): Promise<FileEntry[]> {
  if (depth > maxDepth) return []
  const entries = await listDirectory(relDir)

  for (const entry of entries) {
    if (entry.type === 'directory') {
      entry.children = await getFileTree(entry.path, depth + 1, maxDepth)
    }
  }

  return entries
}

/** Read a file's content as UTF-8 text. */
export async function readFile(relPath: string): Promise<string> {
  const fullPath = resolveSafePath(relPath)
  if (!fullPath) throw new Error('Invalid path')
  return fs.readFile(fullPath, 'utf-8')
}

/** Write content to a file (creates parent dirs if needed). */
export async function writeFile(relPath: string, content: string): Promise<void> {
  const fullPath = resolveSafePath(relPath)
  if (!fullPath) throw new Error('Invalid path')
  await fs.mkdir(path.dirname(fullPath), { recursive: true })
  await fs.writeFile(fullPath, content, 'utf-8')
}

/** Delete a file or directory recursively. */
export async function deleteEntry(relPath: string): Promise<void> {
  const fullPath = resolveSafePath(relPath)
  if (!fullPath) throw new Error('Invalid path')
  await fs.rm(fullPath, { recursive: true, force: true })
}

/** Create a directory (and all parent dirs). */
export async function createDirectory(relPath: string): Promise<void> {
  const fullPath = resolveSafePath(relPath)
  if (!fullPath) throw new Error('Invalid path')
  await fs.mkdir(fullPath, { recursive: true })
}

/** Rename/move an entry. */
export async function renameEntry(oldRel: string, newRel: string): Promise<void> {
  const oldFull = resolveSafePath(oldRel)
  const newFull = resolveSafePath(newRel)
  if (!oldFull || !newFull) throw new Error('Invalid path')
  await fs.mkdir(path.dirname(newFull), { recursive: true })
  await fs.rename(oldFull, newFull)
}

/** Walk the tree and return all file entries (no directories). */
export async function walkFiles(relDir: string = ''): Promise<FileEntry[]> {
  const entries = await listDirectory(relDir)
  const files: FileEntry[] = []

  for (const entry of entries) {
    if (entry.type === 'file') {
      files.push(entry)
    } else {
      files.push(...(await walkFiles(entry.path)))
    }
  }

  return files
}

/** Return absolute path for a relative path (for debugging only). */
export function absolutePath(relPath: string): string {
  return path.join(DATA_DIR, relPath)
}

export { toRelativePath }
