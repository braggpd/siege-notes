import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StreamerCard from '../components/StreamerCard'
import { content } from '../content/loadContent'
import { followIndex, unfollow, useFollowList } from '../follow/browser'

export default function StreamersPage() {
  const follows = useFollowList()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Streamers"
        intro="Channels checked by hand. Follows are saved in this browser only. Nothing is uploaded."
      />
      <p className="max-w-3xl text-sm text-paper-300">
        A poe.ninja character page looks like{' '}
        <span className="text-paper-50">https://poe.ninja/poe2/profile/account/league/character/name</span>.
        The 1.0 league is not live yet, and no public character link on this list was confirmed, so those
        slots stay TBD. Solved Exile has public pages at{' '}
        <span className="text-paper-50">https://app.solvedexile.com/u/name</span> and build shares at{' '}
        <span className="text-paper-50">https://app.solvedexile.com/u/name/build</span>. None of these
        channels had a Solved Exile page that could be confirmed, so those stay TBD too. Links only. This
        site does not call their APIs.
      </p>
      <p className="text-sm">
        <Link to="/following" className="text-brass-300 underline underline-offset-2">
          Your following list
        </Link>
      </p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {content.streamers.map((streamer) => {
          const saved = follows.entries.find((entry) => entry.type === 'index' && entry.streamerId === streamer.id)
          return (
            <StreamerCard
              key={streamer.id}
              streamer={streamer}
              following={Boolean(saved)}
              onFollow={() => followIndex(streamer.id)}
              onUnfollow={() => saved && unfollow(saved.id)}
            />
          )
        })}
      </div>
    </div>
  )
}
