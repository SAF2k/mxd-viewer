import { NextResponse } from 'next/server'
import { createDirectory, ensureDataDir } from '@/lib/fs-store'
import { resolveSafePath, isValidSegment } from '@/lib/security'

/** POST /api/folders
 *  Body JSON: { path: string }  — e.g. "infrastructure" or "infra/k8s"
 */
export async function POST(req: Request) {
  await ensureDataDir()

  let body: { path?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const folderPath = body.path?.trim()
  if (!folderPath) {
    return NextResponse.json({ error: 'path is required' }, { status: 400 })
  }

  // Validate every segment
  const segments = folderPath.split('/')
  for (const seg of segments) {
    if (!isValidSegment(seg)) {
      return NextResponse.json(
        { error: `Invalid folder name: "${seg}"` },
        { status: 400 },
      )
    }
  }

  const safe = resolveSafePath(folderPath)
  if (!safe) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
  }

  try {
    await createDirectory(folderPath)
    return NextResponse.json({ path: folderPath }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Create failed' },
      { status: 500 },
    )
  }
}
