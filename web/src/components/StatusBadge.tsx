import type { Status } from '../content/types'

const LABEL: Record<Status, string> = {
  official: 'Official',
  observed: 'Observed',
  tbd: 'TBD',
}

const HELP: Record<Status, string> = {
  official: 'Stated on an official Grinding Gear Games page.',
  observed: 'Noted by a player after launch. Dated, and separate from official text.',
  tbd: 'Not published yet. A placeholder, not a game fact.',
}

const STYLE: Record<Status, string> = {
  official: 'border-emerald-700 bg-emerald-950 text-emerald-100',
  observed: 'border-amber-600 bg-amber-950 text-amber-100',
  tbd: 'border-dashed border-paper-300 bg-ink-950 text-paper-50',
}

interface Props {
  status: Status
  observedOn?: string
}

export default function StatusBadge({ status, observedOn }: Props) {
  const date = status === 'observed' && observedOn ? ` ${observedOn}` : ''
  return (
    <span
      className={`inline-block shrink-0 rounded border px-2 py-0.5 text-xs font-semibold tracking-wide ${STYLE[status]}`}
      title={HELP[status]}
      data-status={status}
    >
      {LABEL[status]}
      {date}
    </span>
  )
}
