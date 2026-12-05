import { Link } from 'react-router-dom'
import FactList from '../components/FactList'
import OfficialImage from '../components/OfficialImage'
import PageHeader from '../components/PageHeader'
import { content } from '../content/loadContent'
import { officialImageById } from '../images'

export default function CastlesPage() {
  const first = content.castles[0]
  const last = content.castles[content.castles.length - 1]
  const range =
    first && last ? ` (${first.displayName} through ${last.displayName})` : ''

  return (
    <div>
      <OfficialImage image={officialImageById('castles-spires')} />
      <div className="mt-6 max-w-3xl">
      <PageHeader
        title="Castles"
        intro="The faction war is fought over castles on the Atlas. The two official pages do not use the same number, so both are shown."
      />
      <FactList facts={content.castleClaims} />
      <section className="mt-6 rounded-lg border border-dashed border-ink-800 bg-ink-900/60 p-4">
        <h2 className="font-display text-2xl text-paper-50">Your checklist</h2>
        <p className="mt-2 text-paper-300">
          The personal checklist comes in a later change. It will save ticks and notes in this
          browser only. Nothing is uploaded.
        </p>
        <p className="mt-2 text-paper-300">
          {content.castles.length} placeholder rows are already in the data file{range}. Every name
          and region is still TBD. The war notes also live on the{' '}
          <Link to="/sieges" className="text-brass-300 underline underline-offset-2">
            Sieges
          </Link>{' '}
          page.
        </p>
      </section>
      </div>
    </div>
  )
}
