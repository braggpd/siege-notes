import { Link } from 'react-router-dom'
import FactList from '../components/FactList'
import OfficialImage from '../components/OfficialImage'
import PageHeader from '../components/PageHeader'
import { content, factsByIds } from '../content/loadContent'
import { officialImageById } from '../images'

export default function SiegesPage() {
  const counts = factsByIds(content.castleClaims, [
    'castle-count-full-release',
    'castle-count-press-release',
    'castle-count-unresolved',
  ])

  return (
    <div>
      <OfficialImage image={officialImageById('sieges-army')} />
      <div className="mt-6 max-w-3xl">
      <PageHeader
        title="Sieges"
        intro="Campaign battles, the endgame story, and the faction war. Counts that disagree are shown as separate notes."
      />
      <FactList facts={content.sieges} />
      <h2 className="mb-3 mt-8 font-display text-2xl text-paper-50">Castle counts</h2>
      <FactList facts={counts} />
      <p className="mt-4 text-sm text-paper-300">
        Placeholder castle rows are on the{' '}
        <Link to="/castles" className="text-brass-300 underline underline-offset-2">
          Castles
        </Link>{' '}
        page. Commander rules are on the{' '}
        <Link to="/commanders" className="text-brass-300 underline underline-offset-2">
          Commanders
        </Link>{' '}
        page.
      </p>
      </div>
    </div>
  )
}
