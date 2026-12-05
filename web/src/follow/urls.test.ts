import { describe, expect, it } from 'vitest'
import { urlError } from './urls'

describe('follow link checks', () => {
  it('allows empty optional links', () => {
    expect(urlError('', 'platform')).toBeNull()
    expect(urlError('  ', 'poeNinja')).toBeNull()
  })

  it('allows https links on the listed hosts', () => {
    expect(urlError('https://www.twitch.tv/zizaran', 'platform')).toBeNull()
    expect(urlError('https://www.youtube.com/@Zizaran', 'platform')).toBeNull()
    expect(urlError('https://youtu.be/abc', 'platform')).toBeNull()
    expect(urlError('https://poe.ninja/poe2/profile/account/league/character/name', 'poeNinja')).toBeNull()
    expect(urlError('https://app.solvedexile.com/u/name/build', 'solvedExile')).toBeNull()
    expect(urlError('https://solvedexile.com/', 'solvedExile')).toBeNull()
  })

  it('rejects http, other hosts, and disguised links', () => {
    expect(urlError('http://poe.ninja/poe2', 'poeNinja')).toMatch(/https/)
    expect(urlError('https://example.com/poe.ninja', 'poeNinja')).toMatch(/poe.ninja/)
    expect(urlError('https://evil.twitch.tv.example/x', 'platform')).toMatch(/Twitch or YouTube/)
    expect(urlError('https://user:pass@poe.ninja/poe2', 'poeNinja')).toMatch(/not allowed/)
    expect(urlError('javascript:alert(1)', 'platform')).toBeTruthy()
  })
})
