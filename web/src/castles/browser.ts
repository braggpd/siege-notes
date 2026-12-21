import { useSyncExternalStore } from 'react'
import type { KeyValueStore } from '../follow/storage'
import {
  addCustomCastleEntry,
  createCastleStore,
  removeCustomCastleEntry,
  setSeededCastle,
  updateCustomCastleEntry,
} from './storage'
import {
  EMPTY_CASTLE_STATE,
  type CastleChecklistState,
  type CastleOverride,
  type CustomCastle,
} from './types'

function memoryStore(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

const backing: KeyValueStore = typeof localStorage === 'undefined' ? memoryStore() : localStorage
const store = createCastleStore(backing)

let snapshot: CastleChecklistState = store.read()
const listeners = new Set<() => void>()

function commit(next: CastleChecklistState) {
  snapshot = next
  store.write(next)
  listeners.forEach((listener) => listener())
}

export function getCastleSnapshot(): CastleChecklistState {
  return snapshot
}

export function subscribeCastles(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useCastleChecklist(): CastleChecklistState {
  return useSyncExternalStore(subscribeCastles, getCastleSnapshot, () => EMPTY_CASTLE_STATE)
}

export function updateSeededCastle(castleId: string, patch: Partial<CastleOverride>) {
  commit(setSeededCastle(snapshot, castleId, patch))
}

export function addCustomCastle(entry: Omit<CustomCastle, 'id'>) {
  commit(addCustomCastleEntry(snapshot, entry))
}

export function updateCustomCastle(id: string, patch: Partial<Omit<CustomCastle, 'id'>>) {
  commit(updateCustomCastleEntry(snapshot, id, patch))
}

export function removeCustomCastle(id: string) {
  commit(removeCustomCastleEntry(snapshot, id))
}

export function resetCastles() {
  snapshot = { version: 1, seeded: {}, custom: [] }
  store.reset()
  listeners.forEach((listener) => listener())
}
