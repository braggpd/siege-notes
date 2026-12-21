import { describe, expect, it } from 'vitest'
import { loadContent } from './loadContent'
import { parseFacts } from './parseMarkdown'
import { statusErrors } from './status'
import { DISCLAIMER } from '../site'
import type { StatusEntry } from './types'

const entry = (partial: Partial<StatusEntry> & Pick<StatusEntry, 'id' | 'status'>): StatusEntry => ({
  text: 'A note.',
  sources: partial.status === 'official' ? ['full-release'] : [],
  ...partial,
})

describe('status checker', () => {
  it('accepts official, observed, and tbd', () => {
    expect(
      statusErrors([
        entry({ id: 'a', status: 'official' }),
        entry({ id: 'b', status: 'tbd', sources: [] }),
        entry({ id: 'c', status: 'observed', observedOn: '2026-12-11', sources: [] }),
      ]),
    ).toEqual([])
  })

  it('rejects a status that is not one of those three', () => {
    const errors = statusErrors([entry({ id: 'rumor', status: 'guess', sources: [] })])
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('official, observed, or tbd')
  })

  it('requires a date on observed notes', () => {
    const errors = statusErrors([entry({ id: 'seen', status: 'observed', sources: [] })])
    expect(errors.some((error) => error.includes('observedOn'))).toBe(true)
  })
})

describe('markdown facts', () => {
  it('reads a status marker', () => {
    const facts = parseFacts(':::tbd id=example title="Still open"\nUnknown.\n:::\n', 'sample.md')
    expect(facts).toEqual([
      {
        id: 'example',
        status: 'tbd',
        text: 'Unknown.',
        title: 'Still open',
        sources: [],
        observedOn: undefined,
        url: undefined,
      },
    ])
  })
})

describe('seeded content', () => {
  const content = loadContent()

  it('gives every entry a valid status', () => {
    expect(content.entries.length).toBeGreaterThan(0)
    expect(statusErrors(content.entries)).toEqual([])
  })

  it('does not invent observed game facts before launch', () => {
    const gameNotes = content.entries.filter(
      (item) => item.status === 'observed' && !item.id.startsWith('streamer-'),
    )
    expect(gameNotes).toEqual([])
    const channelNotes = content.entries.filter((item) => item.id.startsWith('streamer-') && item.status === 'observed')
    expect(channelNotes.length).toBeGreaterThan(0)
    expect(channelNotes.every((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.observedOn ?? ''))).toBe(true)
  })

  it('keeps three unnamed factions', () => {
    // Placeholder labels until an official page names the factions.
    // Update this test in the same change that records a real name.
    expect(content.factions.map((faction) => faction.name)).toEqual([
      'Faction A',
      'Faction B',
      'Faction C',
    ])
    expect(content.factions.every((faction) => faction.status === 'tbd')).toBe(true)
  })

  it('keeps both official castle counts and 100 placeholder rows', () => {
    const byId = Object.fromEntries(content.castleClaims.map((fact) => [fact.id, fact.text]))
    expect(byId['castle-count-full-release']).toContain('over 100')
    expect(byId['castle-count-press-release']).toContain('100 castles on the Atlas')
    expect(content.castles).toHaveLength(100)
    expect(content.castles.every((castle) => castle.status === 'tbd')).toBe(true)
    expect(content.castles.every((castle) => castle.region === null)).toBe(true)
    expect(content.castles.every((castle) => castle.displayName.startsWith('Unnamed castle'))).toBe(
      true,
    )
  })

  it('has the launch notes shown on the home page', () => {
    for (const id of ['league-name', 'launch-date', 'launch-time']) {
      expect(content.sieges.some((fact) => fact.id === id)).toBe(true)
    }
  })

  it('keeps the reforging before and after sketch', () => {
    const fact = content.reforging.find((item) => item.id === 'before-after')
    expect(fact?.status).toBe('official')
    expect(fact?.text.startsWith('Before:')).toBe(true)
    expect(fact?.text).toContain('\n\nAfter:')
  })

  it('keeps both official mission wordings', () => {
    const text = content.sieges.map((fact) => fact.text).join('\n')
    expect(text).toContain('over 20')
    expect(text).toContain('23 campaign battles')
  })

  it('lists the official source pages', () => {
    expect(Object.keys(content.sourcesById).sort()).toEqual([
      'aug-25',
      'exilecon',
      'full-release',
      'patch-1-0-0',
      'press-release',
    ])
    for (const source of content.sources) {
      expect(source.url.startsWith('https://')).toBe(true)
    }
  })

  it('ships checked channel links and leaves tool profiles empty', () => {
    // Fill poeNinja or solvedExile only after a public URL is checked, then update this test.
    const official = content.streamers.find((streamer) => streamer.id === 'official-channel')
    expect(official?.status).toBe('official')
    expect(official?.youtube).toBe('https://www.youtube.com/@playpathofexile')
    expect(content.streamers.length).toBeGreaterThanOrEqual(8)
    for (const streamer of content.streamers) {
      expect(streamer.poeNinja).toBeNull()
      expect(streamer.solvedExile).toBeNull()
      if (streamer.youtube) expect(streamer.youtube.startsWith('https://')).toBe(true)
      if (streamer.twitch) expect(streamer.twitch.startsWith('https://www.twitch.tv/')).toBe(true)
    }
  })

  it('stamps the site from the newest changelog date', () => {
    expect(content.latestUpdate).toBe(content.changelog[0]?.date)
    expect(content.latestUpdate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('disclaimer', () => {
  it('keeps the required wording', () => {
    expect(DISCLAIMER).toBe(
      "This product isn't affiliated with or endorsed by Grinding Gear Games in any way.",
    )
  })
})
