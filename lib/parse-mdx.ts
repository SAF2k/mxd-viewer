import matter from 'gray-matter'
import readingTime from 'reading-time'
import type { Frontmatter, TocItem, ParsedDoc } from './types'

export function parseMdx(raw: string): ParsedDoc {
  const { content, data } = matter(raw)
  const frontmatter = data as Frontmatter
  const stats = readingTime(content)
  const toc = extractToc(content)

  return {
    content,
    frontmatter,
    toc,
    readingTime: stats.text,
  }
}

function extractToc(content: string): TocItem[] {
  const headingRegex = /^(#{2,4})\s+(.+)$/gm
  const toc: TocItem[] = []
  let match

  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length as 2 | 3 | 4
    const text = match[2].replace(/`([^`]+)`/g, '$1').trim()
    const id = slugify(text)
    toc.push({ id, text, level })
  }

  return toc
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}
