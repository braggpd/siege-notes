import { Link } from 'react-router-dom'
import FactList from '../components/FactList'
import PageHeader from '../components/PageHeader'
import { content } from '../content/loadContent'

export default function CommandersPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Commanders"
        intro="What official pages say you can send commanders to do. Timing and costs are still unpublished."
      />
      <FactList facts={content.commanders} />
      <p className="mt-6 text-sm text-paper-300">
        Campaign battles and the faction war are on the{' '}
        <Link to="/sieges" className="text-brass-300 underline underline-offset-2">
          Sieges
        </Link>{' '}
        page.
      </p>
    </div>
  )
}
