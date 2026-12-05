// A visitor's private list. Index rows point at content/streamers.json.
// Custom rows are typed in by the visitor and kept in full.

export interface IndexFollow {
  id: string
  type: 'index'
  streamerId: string
}

export interface CustomFollow {
  id: string
  type: 'streamer' | 'character'
  displayName: string
  accountName: string
  characterName: string
  platformUrl: string
  poeNinjaUrl: string
  solvedExileUrl: string
  notes: string
}

export type FollowEntry = IndexFollow | CustomFollow

export interface FollowList {
  version: 1
  entries: FollowEntry[]
}

export const EMPTY_FOLLOWS: FollowList = { version: 1, entries: [] }
