import { urlError } from './urls'
import type { CustomFollow, FollowEntry, FollowList } from './types'

// The browser store today. A future server would implement the same three calls.
export interface FollowStore {
  read(): FollowList
  write(list: FollowList): void
  reset(): void
}

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const FOLLOWS_KEY = 'siege-notes.follows.v1'

export function createFollowStore(storage: KeyValueStore, key = FOLLOWS_KEY): FollowStore {
  return {
    read() {
      const raw = storage.getItem(key)
      if (!raw) return { version: 1, entries: [] }
      try {
        return parseFollowList(raw)
      } catch {
        // A broken save should not crash the page. The visitor can import a backup.
        return { version: 1, entries: [] }
      }
    },
    write(list) {
      storage.setItem(key, JSON.stringify(list))
    },
    reset() {
      storage.removeItem(key)
    },
  }
}

export function parseFollowList(raw: string): FollowList {
  const data: unknown = JSON.parse(raw)
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('The file is not a follow list.')
  }
  const record = data as Record<string, unknown>
  if (record.version !== 1) throw new Error('This file is not version 1 of a follow list.')
  if (!Array.isArray(record.entries)) throw new Error('The follow list has no entries array.')
  const entries = record.entries.map((entry, index) => readEntry(entry, index))
  return { version: 1, entries }
}

function readEntry(value: unknown, index: number): FollowEntry {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Entry ${index + 1} is not an object.`)
  }
  const row = value as Record<string, unknown>
  const id = requiredString(row.id, `Entry ${index + 1} needs an id.`)
  if (row.type === 'index') {
    return { id, type: 'index', streamerId: requiredString(row.streamerId, `Entry ${index + 1} needs a streamer id.`) }
  }
  if (row.type !== 'streamer' && row.type !== 'character') {
    throw new Error(`Entry ${index + 1} has a type this site does not know.`)
  }
  const custom: CustomFollow = {
    id,
    type: row.type,
    displayName: requiredString(row.displayName, `Entry ${index + 1} needs a display name.`),
    accountName: optionalString(row.accountName),
    characterName: optionalString(row.characterName),
    platformUrl: optionalString(row.platformUrl),
    poeNinjaUrl: optionalString(row.poeNinjaUrl),
    solvedExileUrl: optionalString(row.solvedExileUrl),
    notes: optionalString(row.notes),
  }
  const problems = customUrlProblems(custom)
  if (problems.length > 0) throw new Error(problems[0])
  return custom
}

function requiredString(value: unknown, message: string): string {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(message)
  return value.trim()
}

function optionalString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function customUrlProblems(entry: Pick<CustomFollow, 'platformUrl' | 'poeNinjaUrl' | 'solvedExileUrl'>): string[] {
  const problems: string[] = []
  const platform = urlError(entry.platformUrl, 'platform')
  const ninja = urlError(entry.poeNinjaUrl, 'poeNinja')
  const solved = urlError(entry.solvedExileUrl, 'solvedExile')
  if (platform) problems.push(platform)
  if (ninja) problems.push(ninja)
  if (solved) problems.push(solved)
  return problems
}

export function exportFollows(list: FollowList): string {
  return JSON.stringify(list, null, 2)
}
