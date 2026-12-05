import PageHeader from '../components/PageHeader'
import { content } from '../content/loadContent'
import { formatDate } from '../site'

export default function ChangelogPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Changelog"
        intro="Dated notes about this website. The newest date is the “last updated” line in the footer. Official patch notes can be added here after launch, with a link to the post."
      />
      <div className="space-y-6">
        {content.changelog.map((entry) => (
          <article key={entry.date}>
            <h2 className="font-display text-2xl text-paper-50">
              <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            </h2>
            <div className="mt-2 space-y-3 text-paper-300">
              {entry.text.split(/\n\n+/).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
