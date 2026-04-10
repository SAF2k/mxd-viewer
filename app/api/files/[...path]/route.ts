import { NextResponse } from 'next/server'
import { readFile, deleteEntry, renameEntry, writeFile } from '@/lib/fs-store'
import { resolveSafePath, isMdxFile, isValidSegment } from '@/lib/security'
import path from 'path'

type Params = { params: Promise<{ path: string[] }> }

function getRelPath(segments: string[]): string {
  return segments.join('/')
}

/** GET /api/files/[...path] — read file content */
export async function GET(_req: Request, { params }: Params) {
  const { path: segments } = await params
  const relPath = getRelPath(segments)

  const safe = resolveSafePath(relPath)
  if (!safe) return NextResponse.json({ error: 'Invalid path' }, { status: 400 })

  try {
    const content = await readFile(relPath)
    return NextResponse.json({ content, path: relPath })
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }
}

/** DELETE /api/files/[...path] — delete file or directory */
export async function DELETE(_req: Request, { params }: Params) {
  const { path: segments } = await params
  const relPath = getRelPath(segments)

  const safe = resolveSafePath(relPath)
  if (!safe) return NextResponse.json({ error: 'Invalid path' }, { status: 400 })

  try {
    await deleteEntry(relPath)
    return NextResponse.json({ deleted: relPath })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Delete failed' },
      { status: 500 },
    )
  }
}

/** PATCH /api/files/[...path] — rename file or folder
 *  Body JSON: { newName: string }  (just the filename, not full path)
 */
export async function PATCH(req: Request, { params }: Params) {
  const { path: segments } = await params
  const relPath = getRelPath(segments)

  const safe = resolveSafePath(relPath)
  if (!safe) return NextResponse.json({ error: 'Invalid path' }, { status: 400 })

  let body: { newName?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { newName } = body
  if (!newName || !isValidSegment(newName)) {
    return NextResponse.json({ error: 'Invalid new name' }, { status: 400 })
  }

  const dir = path.dirname(relPath)
  const newRelPath = dir === '.' ? newName : `${dir}/${newName}`
  const newSafe = resolveSafePath(newRelPath)
  if (!newSafe) return NextResponse.json({ error: 'Invalid new path' }, { status: 400 })

  try {
    await renameEntry(relPath, newRelPath)
    return NextResponse.json({ path: newRelPath })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Rename failed' },
      { status: 500 },
    )
  }
}

/** PUT /api/files/[...path] — update file content */
export async function PUT(req: Request, { params }: Params) {
  const { path: segments } = await params
  const relPath = getRelPath(segments)

  const safe = resolveSafePath(relPath)
  if (!safe || !isMdxFile(relPath)) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
  }

  let body: { content?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (typeof body.content !== 'string') {
    return NextResponse.json({ error: 'content field required' }, { status: 400 })
  }

  try {
    await writeFile(relPath, body.content)
    return NextResponse.json({ path: relPath })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Write failed' },
      { status: 500 },
    )
  }
}
