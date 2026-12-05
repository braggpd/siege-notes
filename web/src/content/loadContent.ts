import factionsFile from '../../../content/factions.json'
import castlesFile from '../../../content/castles.json'
import streamersFile from '../../../content/streamers.json'
import reforgingMd from '../../../content/reforging.md?raw'
import commandersMd from '../../../content/commanders.md?raw'
import siegesMd from '../../../content/sieges.md?raw'
import sourcesMd from '../../../content/sources.md?raw'
import changelogMd from '../../../content/changelog.md?raw'
import { parseChangelog, parseFacts } from './parseMarkdown'
import { readStreamers, streamerStatusEntries } from './readStreamers'
import { sourceErrors, statusErrors } from './status'
import type {
  Castle,
  Fact,
  Faction,
  SiteContent,
  SourceLink,
  Status,
  StatusEntry,
} from './types'

// These four ids are the only official pages the spec allows.
const REQUIRED_SOURCES = ['full-release', 'exilecon', 'press-release', 'aug-25']

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`)
  }
  return value as Record<string, unknown>
}

function asArray(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${label} must be a list.`)
  return value
}

function expectString(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} must be a non-empty string.`)
  }
  return value
}

function readFact(value: unknown, label: string): Fact {
  const row = asRecord(value, label)
  const sources = asArray(row.sources ?? [], `${label}.sources`).map((source, index) =>
    expectString(source, `${label}.sources[${index}]`),
  )
  return {
    id: expectString(row.id, `${label}.id`),
    status: expectString(row.status, `${label}.status`) as Status,
    text: typeof row.text === 'string' ? row.text : '',
    title: typeof row.title === 'string' ? row.title : undefined,
    sources,
    observedOn: typeof row.observedOn === 'string' ? row.observedOn : undefined,
    url: typeof row.url === 'string' ? row.url : undefined,
  }
}

function readFactions(value: unknown): { shared: Fact[]; factions: Faction[] } {
  const file = asRecord(value, 'factions.json')
  const shared = asArray(file.shared, 'factions.json shared').map((row, index) =>
    readFact(row, `shared[${index}]`),
  )
  const factions = asArray(file.factions, 'factions.json factions').map((value, index) => {
    const row = asRecord(value, `factions[${index}]`)
    const rows = asArray(row.rows, `factions[${index}].rows`).map((fact, factIndex) =>
      readFact(fact, `factions[${index}].rows[${factIndex}]`),
    )
    return {
      id: expectString(row.id, `factions[${index}].id`),
      status: expectString(row.status, `factions[${index}].status`) as Status,
      name: expectString(row.name, `factions[${index}].name`),
      rows,
    }
  })
  return { shared, factions }
}

function readCastles(value: unknown): { claims: Fact[]; castles: Castle[] } {
  const file = asRecord(value, 'castles.json')
  const claims = asArray(file.claims, 'castles.json claims').map((row, index) =>
    readFact(row, `claims[${index}]`),
  )
  const castles = asArray(file.castles, 'castles.json castles').map((value, index) => {
    const row = asRecord(value, `castles[${index}]`)
    const region = row.region
    if (region !== null && typeof region !== 'string') {
      throw new Error(`castles[${index}].region must be a string or null.`)
    }
    const sources = asArray(row.sources ?? [], `castles[${index}].sources`).map((source, sourceIndex) =>
      expectString(source, `castles[${index}].sources[${sourceIndex}]`),
    )
    return {
      id: expectString(row.id, `castles[${index}].id`),
      displayName: expectString(row.displayName, `castles[${index}].displayName`),
      region,
      notes: typeof row.notes === 'string' ? row.notes : '',
      sources,
      status: expectString(row.status, `castles[${index}].status`) as Status,
      observedOn: typeof row.observedOn === 'string' ? row.observedOn : undefined,
    }
  })
  return { claims, castles }
}

function toEntry(fact: Fact): StatusEntry {
  return {
    id: fact.id,
    status: fact.status,
    text: fact.text,
    sources: fact.sources,
    observedOn: fact.observedOn,
    url: fact.url,
  }
}

function assemble(): SiteContent {
  const factions = readFactions(factionsFile)
  const castles = readCastles(castlesFile)
  const reforging = parseFacts(reforgingMd, 'reforging.md')
  const commanders = parseFacts(commandersMd, 'commanders.md')
  const sieges = parseFacts(siegesMd, 'sieges.md')
  const sourceFacts = parseFacts(sourcesMd, 'sources.md')
  const streamers = readStreamers(streamersFile)
  const changelog = parseChangelog(changelogMd)

  const sources: SourceLink[] = sourceFacts.map((fact) => {
    if (!fact.url) {
      throw new Error(`${fact.id} in sources.md needs a line "url: https://...".`)
    }
    return {
      id: fact.id,
      label: fact.text,
      url: fact.url,
      status: fact.status,
    }
  })

  const sourcesById: Record<string, SourceLink> = {}
  for (const source of sources) sourcesById[source.id] = source

  for (const id of REQUIRED_SOURCES) {
    if (!sourcesById[id]) {
      throw new Error(`sources.md is missing the official source "${id}".`)
    }
  }

  const entries: StatusEntry[] = [
    ...factions.shared.map(toEntry),
    ...factions.factions.flatMap((faction) => [
      {
        id: faction.id,
        status: faction.status,
        text: faction.name,
        sources: [] as string[],
      },
      ...faction.rows.map(toEntry),
    ]),
    ...castles.claims.map(toEntry),
    ...castles.castles.map((castle) => ({
      id: castle.id,
      status: castle.status,
      text: castle.notes ? `${castle.displayName}. ${castle.notes}` : castle.displayName,
      sources: castle.sources,
      observedOn: castle.observedOn,
    })),
    ...reforging.map(toEntry),
    ...commanders.map(toEntry),
    ...sieges.map(toEntry),
    ...sourceFacts.map(toEntry),
    ...streamerStatusEntries(streamers),
  ]

  const errors = [
    ...statusErrors(entries),
    ...sourceErrors(entries, new Set(sources.map((source) => source.id))),
  ]
  if (changelog.length === 0) {
    errors.push('changelog.md needs at least one ## YYYY-MM-DD heading.')
  }
  if (errors.length > 0) {
    throw new Error(`Content check failed:\n${errors.join('\n')}`)
  }

  return {
    factions: factions.factions,
    factionShared: factions.shared,
    castles: castles.castles,
    castleClaims: castles.claims,
    reforging,
    commanders,
    sieges,
    streamers,
    sources,
    sourcesById,
    changelog,
    latestUpdate: changelog[0]?.date ?? '',
    entries,
  }
}

// Runs at startup. A bad content file fails `npm test` and `npm run build`.
export function loadContent(): SiteContent {
  return assemble()
}

export const content = loadContent()

export function factsByIds(facts: Fact[], ids: string[]): Fact[] {
  return ids.map((id) => {
    const fact = facts.find((item) => item.id === id)
    if (!fact) {
      throw new Error(`Missing content fact "${id}".`)
    }
    return fact
  })
}
