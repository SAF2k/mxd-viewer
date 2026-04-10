export interface Frontmatter {
  title?: string
  description?: string
  author?: string
  date?: string
  tags?: string[]
  version?: string
  status?: 'draft' | 'published' | 'deprecated' | 'archived'
  category?: string
  [key: string]: unknown
}

export interface TocItem {
  id: string
  text: string
  level: 2 | 3 | 4
}

export interface ParsedDoc {
  content: string
  frontmatter: Frontmatter
  toc: TocItem[]
  readingTime: string
}

export interface FileEntry {
  name: string
  path: string
  type: 'file' | 'directory'
  size?: number
  mtime?: string
  children?: FileEntry[]
}

export type ViewMode = 'grid' | 'list'

export interface SearchResult {
  path: string
  name: string
  snippet: string
  matchType: 'filename' | 'content'
}
