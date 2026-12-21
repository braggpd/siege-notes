import { Link } from 'react-router-dom'
import FactList from '../components/FactList'
import OfficialImage from '../components/OfficialImage'
import { content } from '../content/loadContent'
import { officialImageById } from '../images'
import { formatDate } from '../site'

const areas = [
  {
    title: 'Factions',
    to: '/factions',
    text: 'Three placeholder columns until an official page names the factions.',
  },
  {
    title: 'Castles',
    to: '/castles',
    text: 'Both official castle counts side by side, plus your in-browser castle checklist.',
  },
  {
    title: 'Reforging',
    to: '/reforging',
    text: 'What the treasury material does, and the list of details that are still unpublished.',
  },
  {
    title: 'Commanders & sieges',
    to: '/commanders',
    text: 'Atlas commanders, campaign battles, and the faction war.',
    also: { label: 'Sieges', to: '/sieges' },
  },
  {
    title: 'Streamers',
    to: '/streamers',
    text: 'Checked channels, plus a browser follow list with JSON and share-link export.',
    also: { label: 'Following', to: '/following' },
  },
  {
    title: 'Economy Pulse',
    to: '/economy',
    text: 'Cached league currency rates and top movers, attributed to poe.ninja.',
  },
]

function facts(...ids: string[]) {
  return ids.flatMap((id) => content.sieges.filter((fact) => fact.id === id))
}

export default function HomePage() {
  const launch = facts('launch-date', 'launch-time', 'league-name')

  return (
    <div className="space-y-8">
      <OfficialImage image={officialImageById('home-gate')} frame="16 / 7" />
      <header className="max-w-3xl">
        <p className="text-sm uppercase tracking-wide text-brass-300">Unofficial fan notebook</p>
        <h1 className="mt-1 font-display text-4xl text-paper-50 sm:text-5xl">Siege Notes</h1>
        <p className="mt-3 text-lg text-paper-300">
          A second-screen companion for the Path of Exile 2 league start. Keep it open beside the
          game or on a phone. There is no login, and this site does not read the game.
        </p>
      </header>

      <section aria-label="Launch">
        <FactList facts={launch} />
      </section>

      <section>
        <h2 className="mb-3 font-display text-2xl text-paper-50">In the notebook</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {areas.map((area) => (
            <article key={area.to} className="rounded-lg border border-ink-800 bg-ink-900 p-4">
              <h3 className="font-display text-2xl">
                <Link to={area.to} className="text-paper-50 no-underline hover:text-brass-300">
                  {area.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-paper-300">{area.text}</p>
              {area.also ? (
                <p className="mt-3 text-sm">
                  <Link to={area.also.to} className="text-brass-300 underline underline-offset-2">
                    {area.also.label}
                  </Link>
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <p className="text-sm text-paper-300">
        Last updated <time dateTime={content.latestUpdate}>{formatDate(content.latestUpdate)}</time>.{' '}
        <Link to="/changelog" className="text-brass-300 underline underline-offset-2">
          Changelog
        </Link>
        {' · '}
        <Link to="/sources" className="text-brass-300 underline underline-offset-2">
          Sources
        </Link>
      </p>
    </div>
  )
}
