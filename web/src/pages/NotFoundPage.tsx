import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'

export default function NotFoundPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Page not found" intro="That path is not in the notebook." />
      <Link to="/" className="text-brass-300 underline underline-offset-2">
        Back to home
      </Link>
    </div>
  )
}
