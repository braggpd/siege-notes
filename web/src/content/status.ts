import { STATUSES, type Status, type StatusEntry } from './types'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value)
}

// Returns a list of problems. An empty list means the entries are safe to show.
// The site build calls this and stops if anything is wrong, so a typo like
// "offical" cannot ship as if it were a real label.
export function statusErrors(entries: StatusEntry[]): string[] {
  const errors: string[] = []
  const seen = new Set<string>()

  for (const entry of entries) {
    if (!entry.id) {
      errors.push('An entry is missing an id.')
      continue
    }
    if (seen.has(entry.id)) {
      errors.push(`${entry.id} is used more than once.`)
    }
    seen.add(entry.id)

    if (!isStatus(entry.status)) {
      errors.push(
        `${entry.id} has status "${entry.status}". Use official, observed, or tbd.`,
      )
    }
    if (!entry.text.trim()) {
      errors.push(`${entry.id} has no text.`)
    }
    if (entry.status === 'observed' && !entry.observedOn) {
      errors.push(`${entry.id} is observed but has no observedOn date (YYYY-MM-DD).`)
    }
    if (entry.observedOn && !ISO_DATE.test(entry.observedOn)) {
      errors.push(`${entry.id} has observedOn "${entry.observedOn}". Use YYYY-MM-DD.`)
    }
    // An official sentence has to point at a page, or be a source page itself.
    if (entry.status === 'official' && entry.sources.length === 0 && !entry.url) {
      errors.push(`${entry.id} is official but has no source.`)
    }
  }

  return errors
}

export function sourceErrors(entries: StatusEntry[], knownIds: Set<string>): string[] {
  const errors: string[] = []
  for (const entry of entries) {
    for (const sourceId of entry.sources) {
      if (!knownIds.has(sourceId)) {
        errors.push(`${entry.id} cites unknown source "${sourceId}".`)
      }
    }
  }
  return errors
}
