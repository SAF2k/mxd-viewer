'use client'

import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism'
import { copyToClipboard } from '@/lib/clipboard'

interface CodeBlockProps {
  language?: string
  children: string
  filename?: string
}

export function CodeBlock({ language = 'text', children, filename }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await copyToClipboard(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const displayLang = language === 'text' ? 'plain' : language

  return (
    <div className="group relative my-6 rounded-xl overflow-hidden border border-slate-700/60 bg-[#0f172a] shadow-lg">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800/80 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          {/* Traffic light dots */}
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/70" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <span className="w-3 h-3 rounded-full bg-green-500/70" />
          </div>
          {filename && (
            <span className="text-xs text-slate-400 font-mono">{filename}</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">
            {displayLang}
          </span>
          <button
            onClick={handleCopy}
            aria-label={copied ? 'Copied!' : 'Copy code'}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium
              text-slate-400 hover:text-slate-200 hover:bg-slate-700/60
              transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2
              focus:ring-cyan-500/50"
          >
            {copied ? (
              <>
                <CheckIcon />
                <span className="text-green-400">Copied!</span>
              </>
            ) : (
              <>
                <CopyIcon />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code content */}
      <div className="overflow-x-auto">
        <SyntaxHighlighter
          language={language}
          style={oneDark}
          showLineNumbers={children.split('\n').length > 4}
          customStyle={{
            margin: 0,
            padding: '1.25rem 1rem',
            background: 'transparent',
            fontSize: '0.8125rem',
            lineHeight: '1.7',
          }}
          lineNumberStyle={{
            minWidth: '2.5rem',
            paddingRight: '1rem',
            color: '#4a5568',
            userSelect: 'none',
          }}
          wrapLongLines={false}
        >
          {children}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}

function CopyIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
