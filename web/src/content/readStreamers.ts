import type { CuratedStreamer, Status, StatusEntry } from './types'

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`)
  }
  return value as Record<string, unknown>
}

function optionalUrl(value: unknown, label: string): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') throw new Error(`${label} must be a string or null.`)
  return value
}

export function readStreamers(value: unknown): CuratedStreamer[] {
  const file = asRecord(value, 'streamers.json')
  if (!Array.isArray(file.streamers)) throw new Error('streamers.json needs a streamers list.')
  return file.streamers.map((item, index) => {
    const row = asRecord(item, `streamers[${index}]`)
    const character = asRecord(row.character ?? {}, `streamers[${index}].character`)
    const name = row.name
    const notes = row.notes
    if (typeof name !== 'string' || !name.trim()) throw new Error(`streamers[${index}].name is missing.`)
    if (typeof notes !== 'string') throw new Error(`streamers[${index}].notes must be a string.`)
    return {
      id: String(row.id ?? ''),
      name,
      status: String(row.status ?? '') as Status,
      observedOn: typeof row.observedOn === 'string' ? row.observedOn : undefined,
      lastVerified: typeof row.lastVerified === 'string' ? row.lastVerified : '',
      notes,
      playstyleStatus: String(row.playstyleStatus ?? 'tbd') as Status,
      playstyle: typeof row.playstyle === 'string' ? row.playstyle : '',
      youtube: optionalUrl(row.youtube, `streamers[${index}].youtube`),
      twitch: optionalUrl(row.twitch, `streamers[${index}].twitch`),
      poeNinja: optionalUrl(row.poeNinja, `streamers[${index}].poeNinja`),
      solvedExile: optionalUrl(row.solvedExile, `streamers[${index}].solvedExile`),
      character: {
        account: optionalUrl(character.account, `streamers[${index}].character.account`),
        name: optionalUrl(character.name, `streamers[${index}].character.name`),
        league: optionalUrl(character.league, `streamers[${index}].character.league`),
      },
    }
  })
}

export function streamerStatusEntries(streamers: CuratedStreamer[]): StatusEntry[] {
  return streamers.flatMap((streamer) => {
    const rows: StatusEntry[] = [
      {
        id: `streamer-${streamer.id}`,
        status: streamer.status,
        text: streamer.notes || streamer.name,
        sources: [],
        observedOn: streamer.observedOn,
        url: streamer.youtube ?? streamer.twitch ?? undefined,
      },
      {
        id: `streamer-${streamer.id}-playstyle`,
        status: streamer.playstyleStatus,
        text: streamer.playstyle || 'Not recorded yet.',
        sources: [],
        observedOn: streamer.playstyleStatus === 'observed' ? streamer.observedOn : undefined,
      },
    ]
    return rows
  })
}
