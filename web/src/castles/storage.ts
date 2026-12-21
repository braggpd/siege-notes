import type { KeyValueStore } from '../follow/storage'
import {
  CASTLE_STATUSES,
  EMPTY_CASTLE_STATE,
  type CastleChecklistState,
  type CastleOverride,
  type CastleProgressStatus,
  type CustomCastle,
} from './types'

export const CASTLES_KEY = 'siege-notes.castles.v1'

const VALID_STATUSES = new Set<string>(CASTLE_STATUSES.map((item) => item.value))

export interface CastleStore {
  read(): CastleChecklistState
  write(state: CastleChecklistState): void
  reset(): void
}

export function isCastleProgressStatus(value: unknown): value is CastleProgressStatus {
  return typeof value === 'string' && VALID_STATUSES.has(value)
}

export function createCastleStore(storage: KeyValueStore, key = CASTLES_KEY): CastleStore {
  return {
    read() {
      const raw = storage.getItem(key)
      if (!raw) return emptyState()
      try {
        return parseCastleChecklist(raw)
      } catch {
        // Corrupt browser data must never break /castles.
        return emptyState()
      }
    },
    write(state) {
      storage.setItem(key, JSON.stringify(state))
    },
    reset() {
      storage.removeItem(key)
    },
  }
}

export function parseCastleChecklist(raw: string): CastleChecklistState {
  const data: unknown = JSON.parse(raw)
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Not a castle checklist.')
  }
  const record = data as Record<string, unknown>
  if (record.version !== 1) {
    throw new Error('Unsupported castle checklist version.')
  }

  const seeded: Record<string, CastleOverride> = {}
  if (record.seeded && typeof record.seeded === 'object' && !Array.isArray(record.seeded)) {
    for (const [id, value] of Object.entries(record.seeded as Record<string, unknown>)) {
      if (!id.trim() || !value || typeof value !== 'object' || Array.isArray(value)) continue
      const row = value as Record<string, unknown>
      const status = isCastleProgressStatus(row.status) ? row.status : 'unseen'
      const note = typeof row.note === 'string' ? row.note.slice(0, 300) : ''
      const customName =
        typeof row.customName === 'string' && row.customName.trim()
          ? row.customName.trim().slice(0, 120)
          : undefined
      if (status !== 'unseen' || note.trim() !== '' || customName) {
        seeded[id] = customName ? { customName, status, note } : { status, note }
      }
    }
  }

  const custom: CustomCastle[] = []
  if (Array.isArray(record.custom)) {
    for (const item of record.custom) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue
      const row = item as Record<string, unknown>
      const id = typeof row.id === 'string' ? row.id.trim() : ''
      const displayName = typeof row.displayName === 'string' ? row.displayName.trim() : ''
      if (!id || !displayName) continue
      custom.push({
        id,
        displayName: displayName.slice(0, 120),
        region: typeof row.region === 'string' ? row.region.trim().slice(0, 80) : '',
        status: isCastleProgressStatus(row.status) ? row.status : 'unseen',
        note: typeof row.note === 'string' ? row.note.slice(0, 300) : '',
      })
    }
  }

  return { version: 1, seeded, custom }
}

export function setSeededCastle(
  state: CastleChecklistState,
  castleId: string,
  patch: Partial<CastleOverride>,
): CastleChecklistState {
  const existing: CastleOverride = state.seeded[castleId] ?? { status: 'unseen', note: '' }
  const next: CastleOverride = {
    status: patch.status ?? existing.status,
    note: patch.note !== undefined ? patch.note.slice(0, 300) : existing.note,
    ...(patch.customName !== undefined
      ? patch.customName.trim()
        ? { customName: patch.customName.trim().slice(0, 120) }
        : {}
      : existing.customName
        ? { customName: existing.customName }
        : {}),
  }

  const nextSeeded = { ...state.seeded }
  if (next.status === 'unseen' && next.note.trim() === '' && !next.customName) {
    delete nextSeeded[castleId]
  } else {
    nextSeeded[castleId] = next
  }
  return { ...state, seeded: nextSeeded }
}

export function addCustomCastleEntry(
  state: CastleChecklistState,
  entry: Omit<CustomCastle, 'id'>,
  id = `custom-castle-${Date.now()}-${Math.random().toString(16).slice(2)}`,
): CastleChecklistState {
  const displayName = entry.displayName.trim().slice(0, 120)
  if (!displayName) return state
  const created: CustomCastle = {
    id,
    displayName,
    region: entry.region.trim().slice(0, 80),
    status: entry.status,
    note: entry.note.slice(0, 300),
  }
  return { ...state, custom: [...state.custom, created] }
}

export function updateCustomCastleEntry(
  state: CastleChecklistState,
  id: string,
  patch: Partial<Omit<CustomCastle, 'id'>>,
): CastleChecklistState {
  return {
    ...state,
    custom: state.custom.map((item) =>
      item.id === id
        ? {
            ...item,
            displayName:
              patch.displayName !== undefined
                ? patch.displayName.trim().slice(0, 120) || item.displayName
                : item.displayName,
            region: patch.region !== undefined ? patch.region.trim().slice(0, 80) : item.region,
            status: patch.status ?? item.status,
            note: patch.note !== undefined ? patch.note.slice(0, 300) : item.note,
          }
        : item,
    ),
  }
}

export function removeCustomCastleEntry(
  state: CastleChecklistState,
  id: string,
): CastleChecklistState {
  return { ...state, custom: state.custom.filter((item) => item.id !== id) }
}

function emptyState(): CastleChecklistState {
  return { ...EMPTY_CASTLE_STATE, seeded: {}, custom: [] }
}
