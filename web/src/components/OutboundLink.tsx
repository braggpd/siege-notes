import type { ReactNode } from 'react'

// Every outside link leaves this site. New tab, and no opener access.
export default function OutboundLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-brass-300 underline underline-offset-2">
      {children}
    </a>
  )
}
