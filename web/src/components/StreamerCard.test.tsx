/**
 * @vitest-environment happy-dom
 */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import type { CuratedStreamer } from '../content/types'
import StreamerCard from './StreamerCard'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const sample: CuratedStreamer = {
  id: 'sample',
  name: 'Sample',
  status: 'observed',
  observedOn: '2026-12-05',
  lastVerified: '2026-12-05',
  notes: 'A checked channel.',
  playstyleStatus: 'tbd',
  playstyle: 'Not recorded yet.',
  youtube: 'https://www.youtube.com/@Sample',
  twitch: null,
  poeNinja: null,
  solvedExile: null,
  character: { account: null, name: null, league: null },
}

describe('streamer card', () => {
  it('shows TBD for missing links and opens real links in a new tab', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    await act(async () => {
      createRoot(host).render(
        createElement(StreamerCard, {
          streamer: sample,
          following: false,
          onFollow: () => undefined,
          onUnfollow: () => undefined,
        }),
      )
    })
    const html = host.innerHTML
    expect(html).toContain('TBD')
    expect(html).not.toContain('dangerouslySetInnerHTML')
    const link = host.querySelector('a')
    expect(link?.getAttribute('href')).toBe('https://www.youtube.com/@Sample')
    expect(link?.getAttribute('target')).toBe('_blank')
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(host.textContent).toContain('poe.ninja')
    expect(host.textContent).toContain('TBD')
    expect(host.textContent).toContain('Sample')
    host.remove()
  })
})
