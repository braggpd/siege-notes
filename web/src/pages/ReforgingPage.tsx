import FactList from '../components/FactList'
import PageHeader from '../components/PageHeader'
import { content } from '../content/loadContent'

export default function ReforgingPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Reforging"
        intro="Plain-English notes from the official pages. Anything they do not state is marked TBD."
      />
      <FactList facts={content.reforging} />
    </div>
  )
}
