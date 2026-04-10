import { NextResponse } from 'next/server'
import { walkFiles, readFile, ensureDataDir } from '@/lib/fs-store'
import type { SearchResult } from '@/lib/types'

const MAX_RESULTS = 20
const SNIPPET_LENGTH = 140

/** GET /api/search?q=query */
export async function GET(req: Request) {
  try {
    await ensureDataDir()
    const { searchParams } = new URL(req.url)
    const query = searchParams.get('q')?.trim().toLowerCase() ?? ''

    if (query.length < 2) {
      return NextResponse.json({ results: [] })
    }

    const files = await walkFiles('')
    const results: SearchResult[] = []

    for (const file of files) {
      if (results.length >= MAX_RESULTS) break

      // Match by filename first (higher priority)
      if (file.name.toLowerCase().includes(query)) {
        results.push({
          path: file.path,
          name: file.name,
          snippet: file.path,
          matchType: 'filename',
        })
        continue
      }

      // Match by content
      try {
        const content = await readFile(file.path)
        const lower = content.toLowerCase()
        const idx = lower.indexOf(query)
        if (idx !== -1) {
          const start = Math.max(0, idx - 40)
          const end = Math.min(content.length, idx + query.length + 100)
          let snippet = content.slice(start, end).replace(/\n+/g, ' ').trim()
          if (start > 0) snippet = '…' + snippet
          if (end < content.length) snippet += '…'
          results.push({ path: file.path, name: file.name, snippet, matchType: 'content' })
        }
      } catch {
        // Skip unreadable files
      }
    }

    return NextResponse.json({ results })
  } catch (err) {
    console.error('[search] error:', err)
    return NextResponse.json({ results: [], error: 'Search unavailable' }, { status: 500 })
  }
}
