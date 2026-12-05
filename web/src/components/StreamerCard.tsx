import OutboundLink from './OutboundLink'
import StatusBadge from './StatusBadge'
import type { CuratedStreamer } from '../content/types'

interface Props {
  streamer: CuratedStreamer
  following: boolean
  onFollow: () => void
  onUnfollow: () => void
}

function Slot({ label, href, via }: { label: string; href: string | null; via?: string }) {
  if (!href) {
    return (
      <p className="text-sm text-paper-300">
        <StatusBadge status="tbd" /> {label}
      </p>
    )
  }
  return (
    <p className="text-sm">
      <OutboundLink href={href}>{label}</OutboundLink>
      {via ? <span className="text-paper-300"> via {via}</span> : null}
    </p>
  )
}

export default function StreamerCard({ streamer, following, onFollow, onUnfollow }: Props) {
  return (
    <article className="rounded-lg border border-ink-800 bg-ink-900 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-2xl text-paper-50">{streamer.name}</h2>
        <StatusBadge status={streamer.status} observedOn={streamer.observedOn} />
      </div>
      <p className="mt-2 text-sm text-paper-300">{streamer.notes}</p>
      <p className="mt-2 text-sm text-paper-300">
        <StatusBadge status={streamer.playstyleStatus} observedOn={streamer.playstyleStatus === 'observed' ? streamer.observedOn : undefined} />{' '}
        {streamer.playstyle}
      </p>
      <div className="mt-3 flex flex-col gap-1">
        <Slot label="YouTube" href={streamer.youtube} />
        <Slot label="Twitch" href={streamer.twitch} />
        <Slot label="poe.ninja" href={streamer.poeNinja} via="poe.ninja" />
        <Slot label="Solved Exile" href={streamer.solvedExile} via="Solved Exile" />
      </div>
      <p className="mt-2 text-xs text-paper-300">Checked {streamer.lastVerified}</p>
      <button
        type="button"
        className="mt-3 rounded border border-brass-500 px-3 py-1 text-sm text-brass-300"
        onClick={following ? onUnfollow : onFollow}
      >
        {following ? 'Unfollow' : 'Follow'}
      </button>
    </article>
  )
}
