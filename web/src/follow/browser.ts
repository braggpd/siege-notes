import { useSyncExternalStore } from 'react'
import { createFollowStore, exportFollows, parseFollowList, type KeyValueStore } from './storage'
import { EMPTY_FOLLOWS, type CustomFollow, type FollowList } from './types'

// localStorage is missing in some test runs. A memory map keeps the page usable.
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
const store = createFollowStore(backing)

let snapshot: FollowList = store.read()
const listeners = new Set<() => void>()

function commit(next: FollowList) {
  snapshot = next
  store.write(next)
  listeners.forEach((listener) => listener())
}

export function getFollowSnapshot(): FollowList {
  return snapshot
}

export function subscribeFollows(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useFollowList(): FollowList {
  return useSyncExternalStore(subscribeFollows, getFollowSnapshot, () => EMPTY_FOLLOWS)
}

export function followIndex(streamerId: string) {
  if (snapshot.entries.some((entry) => entry.type === 'index' && entry.streamerId === streamerId)) return
  commit({
    version: 1,
    entries: [...snapshot.entries, { id: `index-${streamerId}`, type: 'index', streamerId }],
  })
}

export function unfollow(id: string) {
  commit({ version: 1, entries: snapshot.entries.filter((entry) => entry.id !== id) })
}

export function addCustom(entry: Omit<CustomFollow, 'id'>) {
  const id = `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`
  commit({ version: 1, entries: [...snapshot.entries, { ...entry, id }] })
}

export function replaceFollows(list: FollowList) {
  commit(list)
}

export function resetFollows() {
  snapshot = { version: 1, entries: [] }
  store.reset()
  listeners.forEach((listener) => listener())
}

export function followsAsJson(): string {
  return exportFollows(snapshot)
}

export function importFollowsJson(raw: string): FollowList {
  const list = parseFollowList(raw)
  commit(list)
  return list
}
