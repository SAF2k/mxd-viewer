import path from 'path'

export const DATA_DIR =
  process.env.MDX_DATA_DIR ?? path.join(process.cwd(), 'data', 'docs')

/**
 * Resolve a user-supplied path safely within DATA_DIR.
 * Returns null if the resolved path would escape the data directory.
 */
export function resolveSafePath(userPath: string): string | null {
  if (!userPath && userPath !== '') return DATA_DIR

  // Strip leading slashes and normalize
  const sanitized = userPath.replace(/^\/+/, '')
  const resolved = path.resolve(DATA_DIR, sanitized)

  // Must be exactly DATA_DIR or a child of it
  if (resolved !== DATA_DIR && !resolved.startsWith(DATA_DIR + path.sep)) {
    return null
  }

  return resolved
}

/** Returns the path relative to DATA_DIR with forward slashes */
export function toRelativePath(absPath: string): string {
  return path.relative(DATA_DIR, absPath).replace(/\\/g, '/')
}

export function isValidSegment(name: string): boolean {
  return (
    name.length > 0 &&
    name.length <= 255 &&
    !name.includes('/') &&
    !name.includes('\\') &&
    !name.includes('\0') &&
    name !== '.' &&
    name !== '..'
  )
}

export function isMdxFile(name: string): boolean {
  return /\.(mdx?|md)$/i.test(name)
}
