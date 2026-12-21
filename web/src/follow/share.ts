import { parseFollowList } from './storage'
import type { FollowEntry, FollowList } from './types'

export const SHARE_HASH_PREFIX = '#list='
const MAX_ENCODED_LENGTH = 12_000
const MAX_DECODED_BYTES = 16_384

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/')
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
  const binary = atob(normalized + padding)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function encodeFollowShareToken(list: FollowList): string {
  const json = JSON.stringify({ version: 1, entries: list.entries })
  const bytes = new TextEncoder().encode(json)
  if (bytes.length > MAX_DECODED_BYTES) {
    throw new Error('This follow list is too large for a share link. Use Export JSON instead.')
  }
  return bytesToBase64Url(bytes)
}

export function buildFollowShareUrl(list: FollowList, origin: string, pathname = '/following'): string {
  const token = encodeFollowShareToken(list)
  const cleanOrigin = origin.replace(/\/+$/g, '')
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `${cleanOrigin}${cleanPath}${SHARE_HASH_PREFIX}${token}`
}

export function extractShareTokenFromHash(hash: string): string | null {
  if (!hash.startsWith(SHARE_HASH_PREFIX)) return null
  const token = hash.slice(SHARE_HASH_PREFIX.length).trim()
  return token || null
}

export function decodeFollowShareToken(token: string): FollowList {
  const trimmed = token.trim()
  if (!trimmed) throw new Error('The share link is empty.')
  if (trimmed.length > MAX_ENCODED_LENGTH) {
    throw new Error('The share link is too large.')
  }
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    throw new Error('The share link is not valid.')
  }
  let raw: string
  try {
    const bytes = base64UrlToBytes(trimmed)
    if (bytes.length > MAX_DECODED_BYTES) {
      throw new Error('The share link payload is too large.')
    }
    raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch (err) {
    if (err instanceof Error && err.message.includes('too large')) throw err
    throw new Error('Could not decode the share link.')
  }
  return parseFollowList(raw)
}

function entryKey(entry: FollowEntry): string {
  if (entry.type === 'index') return `index:${entry.streamerId}`
  return [
    'custom',
    entry.type,
    entry.displayName.toLowerCase(),
    entry.accountName.toLowerCase(),
    entry.characterName.toLowerCase(),
    entry.platformUrl.toLowerCase(),
    entry.poeNinjaUrl.toLowerCase(),
    entry.solvedExileUrl.toLowerCase(),
  ].join('|')
}

export function mergeFollowLists(current: FollowList, incoming: FollowList): FollowList {
  const seen = new Set(current.entries.map(entryKey))
  const merged = [...current.entries]
  for (const entry of incoming.entries) {
    const key = entryKey(entry)
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(entry)
  }
  return { version: 1, entries: merged }
}
