import FactList from '../components/FactList'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { content, factsByIds } from '../content/loadContent'

export default function SourcesPage() {
  const disagreements = [
    ...factsByIds(content.castleClaims, ['castle-count-full-release', 'castle-count-press-release']),
    ...factsByIds(content.sieges, ['missions-over-20', 'battles-23', 'mission-count-both']),
  ]

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Sources"
        intro="Game notes on this site cite these official pages. Wikis, datamined text, and unofficial guides are not used."
      />
      <ul className="space-y-3">
        {content.sources.map((source) => (
          <li key={source.id} className="rounded-lg border border-ink-800 bg-ink-900 p-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={source.status} />
              <span className="text-xs text-paper-300">{source.id}</span>
            </div>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="break-all text-brass-300 underline underline-offset-2"
            >
              {source.label}
            </a>
          </li>
        ))}
      </ul>
      <h2 className="mb-3 mt-8 font-display text-2xl text-paper-50">Where the official pages disagree</h2>
      <p className="mb-3 text-paper-300">
        The August 25 announcement is listed because the project spec names it as an official
        source. No game sentence here is attributed to that post alone.
      </p>
      <FactList facts={disagreements} />
    </div>
  )
}
