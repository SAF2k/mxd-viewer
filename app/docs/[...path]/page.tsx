import { notFound } from 'next/navigation'
import { stat } from 'fs/promises'
import { resolveSafePath, isMdxFile } from '@/lib/security'
import { readFile } from '@/lib/fs-store'
import { parseMdx } from '@/lib/parse-mdx'
import { DocViewer } from '@/components/DocViewer'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ path: string[] }> }

function getRelPath(segments: string[]): string {
  return segments.join('/')
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { path: segments } = await params
  const relPath = getRelPath(segments)

  try {
    const content = await readFile(relPath)
    const { frontmatter } = parseMdx(content)
    return {
      title: frontmatter.title ?? segments[segments.length - 1].replace(/\.mdx?$/, ''),
      description: frontmatter.description,
    }
  } catch {
    return { title: 'Document' }
  }
}

export default async function DocPage({ params }: Params) {
  const { path: segments } = await params
  const relPath = getRelPath(segments)

  if (!isMdxFile(relPath)) notFound()

  const safePath = resolveSafePath(relPath)
  if (!safePath) notFound()

  try {
    await stat(safePath)
  } catch {
    notFound()
  }

  let content: string
  try {
    content = await readFile(relPath)
  } catch {
    notFound()
  }

  const doc = parseMdx(content)
  const filename = segments[segments.length - 1]

  return <DocViewer doc={doc} filename={filename} filePath={relPath} />
}
