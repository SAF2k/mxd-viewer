import { NextResponse } from 'next/server'
import {
  ensureDataDir,
  listDirectory,
  getFileTree,
  writeFile,
} from '@/lib/fs-store'
import { isValidSegment, isMdxFile, resolveSafePath } from '@/lib/security'
import path from 'path'

/** GET /api/files?path=foo/bar[&tree=true]
 *  Returns the directory listing or full tree.
 */
export async function GET(req: Request) {
  await ensureDataDir()
  const url = new URL(req.url)
  const relPath = url.searchParams.get('path') ?? ''
  const tree = url.searchParams.get('tree') === 'true'

  try {
    const entries = tree
      ? await getFileTree(relPath)
      : await listDirectory(relPath)
    return NextResponse.json({ entries })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}

/** POST /api/files
 *  Upload one or more .mdx files.
 *  Body: multipart/form-data  fields: path (string), file (File)
 */
export async function POST(req: Request) {
  await ensureDataDir()

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const targetPath = (formData.get('path') as string | null) ?? ''
  const files = formData.getAll('file') as File[]

  if (!files.length) {
    return NextResponse.json({ error: 'No files provided' }, { status: 400 })
  }

  const saved: string[] = []
  const errors: string[] = []

  for (const file of files) {
    if (!(file instanceof File)) continue

    const filename = file.name
    if (!isValidSegment(filename) || !isMdxFile(filename)) {
      errors.push(`${filename}: not a valid .mdx/.md file`)
      continue
    }
    if (file.size > 10 * 1024 * 1024) {
      errors.push(`${filename}: exceeds 10 MB limit`)
      continue
    }

    const relPath = targetPath ? `${targetPath}/${filename}` : filename
    const safeCheck = resolveSafePath(relPath)
    if (!safeCheck) {
      errors.push(`${filename}: invalid path`)
      continue
    }

    try {
      const content = await file.text()
      await writeFile(relPath, content)
      saved.push(relPath)
    } catch (err) {
      errors.push(`${filename}: ${err instanceof Error ? err.message : 'write failed'}`)
    }
  }

  if (saved.length === 0) {
    return NextResponse.json({ error: errors.join('; ') }, { status: 400 })
  }

  return NextResponse.json({ saved, errors }, { status: 201 })
}
