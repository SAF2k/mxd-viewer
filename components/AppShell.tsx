'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from './Sidebar'
import { ThemeToggle } from './ThemeToggle'
import { SearchModal } from './SearchModal'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const pathname = usePathname()

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileSidebarOpen(false)
  }, [pathname])

  // Cmd+K / Ctrl+K to open search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex-shrink-0">
            <Sidebar onCloseMobile={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top navbar */}
        <header className="flex items-center justify-between h-12 px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex-shrink-0 z-30">
          {/* Mobile hamburger + brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open sidebar"
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg
                text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100
                hover:bg-slate-100 dark:hover:bg-slate-800
                transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <MenuIcon />
            </button>

            {/* Search button */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search documents"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm
                text-slate-400 dark:text-slate-500
                border border-slate-200 dark:border-slate-700
                hover:border-slate-300 dark:hover:border-slate-600
                hover:text-slate-700 dark:hover:text-slate-300
                bg-white dark:bg-slate-900
                transition-all duration-200 cursor-pointer
                focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <SearchIcon />
              <span className="hidden sm:inline text-xs">Search docs…</span>
              <span className="hidden sm:flex items-center gap-0.5 ml-2">
                <kbd className="text-[10px] px-1 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-600 font-mono">⌘K</kbd>
              </span>
            </button>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}

function MenuIcon() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
}
function SearchIcon() {
  return <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
}
