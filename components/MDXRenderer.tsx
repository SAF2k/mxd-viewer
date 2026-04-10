'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import type { Components } from 'react-markdown'
import type { ReactNode, HTMLAttributes } from 'react'
import { CodeBlock } from './CodeBlock'
import { Callout, parseCalloutType } from './Callout'
import { slugify } from '@/lib/parse-mdx'

interface MDXRendererProps {
  content: string
}

export function MDXRenderer({ content }: MDXRendererProps) {
  const components: Components = {
    // Code blocks
    code(props) {
      const { children, className } = props
      const match = /language-(\w+)/.exec(className || '')
      const language = match?.[1] ?? 'text'

      // Extract filename from {filename} meta or lang:filename syntax
      const raw = String(children).replace(/\n$/, '')

      // Inline code (no language class = inline)
      if (!className) {
        return (
          <code className="px-1.5 py-0.5 rounded text-[0.8125em] font-mono bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60">
            {children}
          </code>
        )
      }

      return <CodeBlock language={language}>{raw}</CodeBlock>
    },

    // Blockquotes → detect GitHub Alert syntax
    blockquote({ children }: { children?: ReactNode }) {
      const text = extractTextFromChildren(children)
      const calloutType = parseCalloutType(text.trim())

      if (calloutType) {
        const cleaned = stripCalloutMarker(children)
        return <Callout type={calloutType}>{cleaned}</Callout>
      }

      return (
        <blockquote className="border-l-4 border-cyan-400 dark:border-cyan-600 pl-4 my-6 italic text-slate-600 dark:text-slate-400">
          {children}
        </blockquote>
      )
    },

    // Headings with anchor links
    h1({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
      const id = typeof children === 'string' ? slugify(children) : undefined
      return (
        <h1 id={id} className="group scroll-mt-20" {...props}>
          {children}
          {id && <AnchorLink id={id} />}
        </h1>
      )
    },
    h2({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
      const text = extractText(children)
      const id = slugify(text)
      return (
        <h2 id={id} className="group scroll-mt-20" {...props}>
          {children}
          <AnchorLink id={id} />
        </h2>
      )
    },
    h3({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
      const text = extractText(children)
      const id = slugify(text)
      return (
        <h3 id={id} className="group scroll-mt-20" {...props}>
          {children}
          <AnchorLink id={id} />
        </h3>
      )
    },
    h4({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
      const text = extractText(children)
      const id = slugify(text)
      return (
        <h4 id={id} className="group scroll-mt-20" {...props}>
          {children}
          <AnchorLink id={id} />
        </h4>
      )
    },

    // Tables — wrapped for horizontal scroll on mobile
    table({ children }: { children?: ReactNode }) {
      return (
        <div className="my-6 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700/60">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700/60">
            {children}
          </table>
        </div>
      )
    },
    thead({ children }: { children?: ReactNode }) {
      return <thead className="bg-slate-50 dark:bg-slate-800/60">{children}</thead>
    },
    tr({ children }: { children?: ReactNode }) {
      return <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/30">{children}</tr>
    },
    th({ children }: { children?: ReactNode }) {
      return (
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 whitespace-nowrap">
          {children}
        </th>
      )
    },
    td({ children }: { children?: ReactNode }) {
      return (
        <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
          {children}
        </td>
      )
    },

    // Task list items
    li({ children, ...props }: HTMLAttributes<HTMLLIElement> & { checked?: boolean | null }) {
      const { checked } = props as { checked?: boolean | null }
      if (checked !== null && checked !== undefined) {
        return (
          <li className="flex items-start gap-2 list-none" style={{ marginLeft: '-1.5rem' }}>
            <span className="mt-0.5 flex-shrink-0">
              {checked ? <CheckedBox /> : <UncheckedBox />}
            </span>
            <span className={checked ? 'line-through text-slate-400 dark:text-slate-600' : ''}>
              {children}
            </span>
          </li>
        )
      }
      return <li {...props}>{children}</li>
    },

    // Images
    img({ src, alt, ...props }) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? ''}
          loading="lazy"
          className="rounded-lg border border-slate-200 dark:border-slate-700/60 my-6 max-w-full"
          {...props}
        />
      )
    },

    // Horizontal rule
    hr() {
      return <hr className="my-8 border-slate-200 dark:border-slate-700/60" />
    },
  }

  return (
    <div className="prose prose-slate dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: 'wrap' }],
        ]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

function AnchorLink({ id }: { id: string }) {
  return (
    <a
      href={`#${id}`}
      aria-label="Direct link to section"
      className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200
        text-slate-400 hover:text-cyan-500 dark:hover:text-cyan-400 no-underline"
      onClick={(e) => {
        e.preventDefault()
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
        history.pushState(null, '', `#${id}`)
      }}
    >
      <span aria-hidden="true">#</span>
    </a>
  )
}

function CheckedBox() {
  return (
    <svg className="w-4 h-4 text-cyan-600 dark:text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12zm13.707-3.293a1 1 0 0 0-1.414 0L10 12.586l-1.293-1.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l5-5a1 1 0 0 0 0-1.414z" clipRule="evenodd" />
    </svg>
  )
}

function UncheckedBox() {
  return (
    <svg className="w-4 h-4 text-slate-400 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}

// Helpers
function extractText(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (node && typeof node === 'object' && 'props' in (node as object)) {
    const el = node as React.ReactElement<{ children?: ReactNode }>
    return extractText(el.props?.children)
  }
  return ''
}

function extractTextFromChildren(node: ReactNode): string {
  return extractText(node)
}

function stripCalloutMarker(node: ReactNode): ReactNode {
  if (!node) return node
  if (Array.isArray(node)) {
    const [first, ...rest] = node as ReactNode[]
    const stripped = stripFirstParagraphLine(first)
    return [stripped, ...rest]
  }
  return node
}

function stripFirstParagraphLine(node: ReactNode): ReactNode {
  if (!node) return node
  // If it's a <p> with text starting with [!TYPE], strip that line
  if (typeof node === 'object' && node !== null && 'props' in (node as object)) {
    const el = node as React.ReactElement<{ children?: ReactNode }>
    if (el.type === 'p') {
      const children = el.props?.children
      if (typeof children === 'string' && /^\[!/.test(children)) {
        return null
      }
      if (Array.isArray(children)) {
        const filtered = (children as ReactNode[]).filter((c) => {
          if (typeof c === 'string' && /^\[!/.test(c)) return false
          return true
        })
        return { ...el, props: { ...el.props, children: filtered } }
      }
    }
  }
  return node
}

// Need React import for ReactElement usage
import React from 'react'
