import FactList from '../components/FactList'
import OfficialImage from '../components/OfficialImage'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { content } from '../content/loadContent'
import { officialImageById } from '../images'

export default function FactionsPage() {
  // The one-line official summary sits above the columns. The longer
  // notes (buildings, names, switching) follow, so a second screen shows
  // the three factions without scrolling past four cards.
  const lead = content.factionShared.filter((fact) => fact.id === 'three-factions')
  const rest = content.factionShared.filter((fact) => fact.id !== 'three-factions')

  return (
    <div>
      <OfficialImage image={officialImageById('factions-hall')} />
      <div className="mt-6">
      <PageHeader
        title="Factions"
        intro="Official pages say there are three factions and stop there. The columns below are placeholders until names are published."
      />
      <div className="max-w-3xl">
        <FactList facts={lead} />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {content.factions.map((faction) => (
          <section key={faction.id} className="rounded-lg border border-ink-800 bg-ink-900 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl text-paper-50">{faction.name}</h2>
              <StatusBadge status={faction.status} />
            </div>
            <FactList facts={faction.rows} />
          </section>
        ))}
      </div>
      <div className="mt-6 max-w-3xl">
        <FactList facts={rest} />
      </div>
      </div>
    </div>
  )
}
