import { describe, expect, it } from 'vitest'
import {
  buildFollowShareUrl,
  decodeFollowShareToken,
  encodeFollowShareToken,
  extractShareTokenFromHash,
  mergeFollowLists,
} from './share'
import type { FollowList } from './types'

const sampleList: FollowList = {
  version: 1,
  entries: [
    { id: 'index-zizaran', type: 'index', streamerId: 'zizaran' },
    {
      id: 'custom-1',
      type: 'character',
      displayName: 'Exile — Café',
      accountName: 'braggpd',
      characterName: 'SiegeTester',
      platformUrl: 'https://www.twitch.tv/zizaran',
      poeNinjaUrl: 'https://poe.ninja/poe2/economy',
      solvedExileUrl: '',
      notes: 'League starter — test UTF-8',
    },
  ],
}

describe('shareable follow list', () => {
  it('round-trips a follow list through a URL hash link', () => {
    const url = buildFollowShareUrl(sampleList, 'https://siege-notes.rootandbranches.net')
    expect(url.startsWith('https://siege-notes.rootandbranches.net/following#list=')).toBe(true)

    const hash = new URL(url).hash
    const token = extractShareTokenFromHash(hash)
    expect(token).toBeTruthy()
    const decoded = decodeFollowShareToken(token ?? '')
    expect(decoded).toEqual(sampleList)
  })

  it('rejects bad hosts inside decoded share links', () => {
    const bad: FollowList = {
      version: 1,
      entries: [
        {
          id: 'custom-bad',
          type: 'streamer',
          displayName: 'Bad link',
          accountName: '',
          characterName: '',
          platformUrl: 'https://evil.example.com/nope',
          poeNinjaUrl: '',
          solvedExileUrl: '',
          notes: '',
        },
      ],
    }
    const token = encodeFollowShareToken(bad)
    expect(() => decodeFollowShareToken(token)).toThrow(/Twitch or YouTube/)
  })

  it('rejects malformed tokens', () => {
    expect(extractShareTokenFromHash('')).toBeNull()
    expect(extractShareTokenFromHash('#other=abc')).toBeNull()
    expect(() => decodeFollowShareToken('not!valid!base64')).toThrow()
  })

  it('merges incoming entries without duplicating existing follows', () => {
    const current: FollowList = {
      version: 1,
      entries: [{ id: 'index-zizaran', type: 'index', streamerId: 'zizaran' }],
    }
    const merged = mergeFollowLists(current, sampleList)
    expect(merged.entries).toHaveLength(2)
    expect(merged.entries[0]?.id).toBe('index-zizaran')
    expect(merged.entries[1]?.id).toBe('custom-1')
  })
})
