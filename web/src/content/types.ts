// A note on the site is one of these three. There is no fourth state.
// official: an official Grinding Gear Games page says this.
// observed: a player saw it in game, and the note has a date.
// tbd: not published. A placeholder, not a game fact.
export const STATUSES = ['official', 'observed', 'tbd'] as const

export type Status = (typeof STATUSES)[number]

export interface Fact {
  id: string
  status: Status
  text: string
  title?: string
  sources: string[]
  observedOn?: string
  url?: string
}

export interface Faction {
  id: string
  status: Status
  name: string
  rows: Fact[]
}

export interface Castle {
  id: string
  displayName: string
  region: string | null
  notes: string
  sources: string[]
  status: Status
  observedOn?: string
}

export interface ChangelogEntry {
  date: string
  text: string
}

// A hand-curated channel. Null links are TBD, not guessed URLs.
// character is empty until a league character is checked and filled in.
export interface StreamerCharacterSlot {
  account: string | null
  name: string | null
  league: string | null
}

export interface CuratedStreamer {
  id: string
  name: string
  status: Status
  observedOn?: string
  lastVerified: string
  notes: string
  playstyleStatus: Status
  playstyle: string
  youtube: string | null
  twitch: string | null
  poeNinja: string | null
  solvedExile: string | null
  character: StreamerCharacterSlot
}

export interface SourceLink {
  id: string
  label: string
  url: string
  status: Status
}

// What the pages read. Built once from the files in /content.
export interface SiteContent {
  factions: Faction[]
  factionShared: Fact[]
  castles: Castle[]
  castleClaims: Fact[]
  reforging: Fact[]
  commanders: Fact[]
  sieges: Fact[]
  streamers: CuratedStreamer[]
  sources: SourceLink[]
  sourcesById: Record<string, SourceLink>
  changelog: ChangelogEntry[]
  latestUpdate: string
  entries: StatusEntry[]
}

// The flat list the status checker walks. Castles and factions are
// included, not only the prose facts.
export interface StatusEntry {
  id: string
  status: string
  text: string
  sources: string[]
  observedOn?: string
  url?: string
}
