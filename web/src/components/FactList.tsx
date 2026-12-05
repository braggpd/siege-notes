import type { ReactNode } from 'react'
import { content } from '../content/loadContent'
import type { Fact } from '../content/types'
import StatusBadge from './StatusBadge'

interface Props {
  facts: Fact[]
}

// Our own notes only. Still build React nodes instead of HTML so a
// markdown slip cannot inject markup.
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g
  let last = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const href = match[2] ?? ''
    nodes.push(
      <a
        key={`${keyPrefix}-${match.index}`}
        href={href}
        target="_blank"
        rel="noreferrer"
        className="text-brass-300 underline underline-offset-2"
      >
        {match[1]}
      </a>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

function FactBody({ text, id }: { text: string; id: string }) {
  const blocks = text.split(/\n\n+/)
  return (
    <div className="space-y-3 leading-relaxed">
      {blocks.map((block, index) => {
        const lines = block.split('\n').filter((line) => line.length > 0)
        if (lines.length > 0 && lines.every((line) => line.startsWith('- '))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>{renderInline(line.slice(2), `${id}-${index}-${lineIndex}`)}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 ? ' ' : null}
                {renderInline(line, `${id}-${index}-${lineIndex}`)}
              </span>
            ))}
          </p>
        )
      })}
    </div>
  )
}

function BeforeAfter({ text }: { text: string }) {
  const match = text.match(/^Before:\s*([\s\S]*?)\n\nAfter:\s*([\s\S]*?)\n\n([\s\S]+)$/)
  if (!match) return <FactBody text={text} id="before-after" />
  const before = (match[1] ?? '').trim()
  const after = (match[2] ?? '').trim()
  const note = (match[3] ?? '').trim()
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded border border-ink-800 bg-ink-950 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-paper-300">Before</p>
          <p className="mt-1">{before}</p>
        </div>
        <div className="rounded border border-brass-500/50 bg-ink-950 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-brass-300">After</p>
          <p className="mt-1">{after}</p>
        </div>
      </div>
      <p className="text-sm text-paper-300">{note}</p>
    </div>
  )
}

function SourceLinks({ ids }: { ids: string[] }) {
  if (ids.length === 0) return null
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {ids.map((id) => {
        const source = content.sourcesById[id]
        return (
          <li key={id}>
            {source ? (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="break-all text-brass-300 underline underline-offset-2"
              >
                {source.label}
              </a>
            ) : (
              <span>{id}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

const FRAME: Record<Fact['status'], string> = {
  official: 'border-emerald-800 bg-ink-900',
  observed: 'border-amber-700 bg-amber-950/50',
  tbd: 'border-dashed border-ink-800 bg-ink-900/70',
}

export default function FactList({ facts }: Props) {
  return (
    <div className="space-y-3">
      {facts.map((fact) => (
        <article key={fact.id} className={`rounded-lg border p-3 ${FRAME[fact.status]}`}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={fact.status} observedOn={fact.observedOn} />
            {fact.title ? <h3 className="font-display text-lg text-paper-50">{fact.title}</h3> : null}
          </div>
          {fact.id === 'before-after' ? <BeforeAfter text={fact.text} /> : <FactBody text={fact.text} id={fact.id} />}
          <SourceLinks ids={fact.sources} />
        </article>
      ))}
    </div>
  )
}
