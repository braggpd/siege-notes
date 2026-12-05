import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { content } from '../content/loadContent'
import { DISCLAIMER, IMAGE_DISCLAIMER, PAGES, formatDate } from '../site'

interface Props {
  children: ReactNode
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded px-2 py-1 text-sm no-underline',
    isActive ? 'bg-brass-500/20 text-brass-300' : 'text-paper-300 hover:text-paper-50',
  ].join(' ')

export default function Layout({ children }: Props) {
  const { pathname } = useLocation()
  const page = PAGES.find((item) => item.path === pathname)
  const mainRef = useRef<HTMLElement>(null)

  // The notes pane is the part that scrolls. Reset it on every page,
  // or a long page leaves the next page already scrolled down.
  useLayoutEffect(() => {
    mainRef.current?.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!page) {
      document.title = 'Page not found · Siege Notes'
    } else if (page.path === '/') {
      document.title = 'Siege Notes — fan companion'
    } else {
      document.title = `${page.label} · Siege Notes`
    }
  }, [page])

  return (
    <div className="flex h-dvh flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded focus:bg-ink-900 focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="border-b border-ink-800 bg-ink-950/90">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <Link to="/" className="font-display text-xl text-paper-50 no-underline">
              Siege Notes
            </Link>
            <p className="text-xs text-paper-300">
              Updated{' '}
              <time dateTime={content.latestUpdate}>{formatDate(content.latestUpdate)}</time>
            </p>
          </div>
          <p className="text-sm text-paper-300">Unofficial fan notes for Conquerors of Wraeclast</p>
          <nav className="flex flex-wrap gap-1" aria-label="Primary">
            {PAGES.map((item) => (
              <NavLink key={item.id} to={item.path} className={navClass} end={item.path === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      {/* The middle pane scrolls. The disclaimer stays on screen, and it
          does not cover the notes. */}
      <main id="content" ref={mainRef} className="min-h-0 w-full flex-1 overflow-y-auto overflow-x-hidden">
        <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6">{children}</div>
      </main>
      <footer className="shrink-0 border-t border-ink-800 bg-ink-950 px-4 py-3 text-sm text-paper-300">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1">
          <p>{DISCLAIMER}</p>
          <p>{IMAGE_DISCLAIMER}</p>
          <p className="text-xs">
            Last updated <time dateTime={content.latestUpdate}>{formatDate(content.latestUpdate)}</time>
            {' · '}
            <Link to="/sources" className="text-brass-300 underline underline-offset-2">
              Sources
            </Link>
            {' · '}
            <Link to="/changelog" className="text-brass-300 underline underline-offset-2">
              Changelog
            </Link>
          </p>
        </div>
      </footer>
    </div>
  )
}
