import { describe, expect, it } from 'vitest'
import { createFollowStore, exportFollows, parseFollowList, type KeyValueStore } from './storage'

function memory(): KeyValueStore {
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

describe('follow storage', () => {
  it('reads, writes, and resets', () => {
    const store = createFollowStore(memory())
    expect(store.read().entries).toEqual([])
    store.write({
      version: 1,
      entries: [{ id: 'index-zizaran', type: 'index', streamerId: 'zizaran' }],
    })
    expect(store.read().entries).toHaveLength(1)
    store.reset()
    expect(store.read().entries).toEqual([])
  })

  it('round-trips a custom character and rejects a bad link', () => {
    const list = {
      version: 1 as const,
      entries: [
        {
          id: 'custom-1',
          type: 'character' as const,
          displayName: 'Example',
          accountName: 'Account',
          characterName: 'Hero',
          platformUrl: 'https://www.twitch.tv/example',
          poeNinjaUrl: '',
          solvedExileUrl: 'https://app.solvedexile.com/u/example/build',
          notes: 'A note <script>',
        },
      ],
    }
    const parsed = parseFollowList(exportFollows(list))
    expect(parsed.entries[0]).toMatchObject({ displayName: 'Example', notes: 'A note <script>' })
    expect(() =>
      parseFollowList(
        JSON.stringify({
          version: 1,
          entries: [{ ...list.entries[0], poeNinjaUrl: 'https://evil.example/ninja' }],
        }),
      ),
    ).toThrow(/poe.ninja/)
  })
})
