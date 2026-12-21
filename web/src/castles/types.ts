export type CastleProgressStatus = 'unseen' | 'noted' | 'sieging' | 'captured' | 'lost'

export const CASTLE_STATUSES: { value: CastleProgressStatus; label: string }[] = [
  { value: 'unseen', label: 'Unseen' },
  { value: 'noted', label: 'Noted' },
  { value: 'sieging', label: 'Sieging' },
  { value: 'captured', label: 'Captured' },
  { value: 'lost', label: 'Lost' },
]

export interface CastleOverride {
  /** Optional local label override for a seeded placeholder row. */
  customName?: string
  status: CastleProgressStatus
  note: string
}

export interface CustomCastle {
  id: string
  displayName: string
  region: string
  status: CastleProgressStatus
  note: string
}

export interface CastleChecklistState {
  version: 1
  /** Keyed by seeded castle id (e.g. "castle-001"). Only modified rows are stored. */
  seeded: Record<string, CastleOverride>
  /** Extra castles added by the player (supports "over 100" castles). */
  custom: CustomCastle[]
}

export const EMPTY_CASTLE_STATE: CastleChecklistState = {
  version: 1,
  seeded: {},
  custom: [],
}
