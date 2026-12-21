import { describe, expect, it } from 'vitest'
import { formatChange, formatDivine, parseEconomySnapshot } from './parse'

describe('economy snapshot parser', () => {
  it('parses a valid poe.ninja snapshot and sanitizes outbound URLs', () => {
    const parsed = parseEconomySnapshot({
      version: 1,
      league: 'Conquerors of Wraeclast',
      leagueSlug: 'conquerorsofwraeclast',
      fetchedAt: '2026-12-21T01:00:00Z',
      observedOn: '2026-12-21',
      source: {
        name: 'poe.ninja',
        url: 'https://poe.ninja/poe2/economy/conquerorsofwraeclast/currency',
      },
      rates: {
        exaltedPerDivine: 322.9,
        chaosPerDivine: 24.38,
      },
      history: [
        { timestamp: '2026-12-20T01:00:00Z', exaltedPerDivine: 290, chaosPerDivine: 22 },
        { timestamp: '2026-12-21T01:00:00Z', exaltedPerDivine: 322.9, chaosPerDivine: 24.38 },
      ],
      topMovers: {
        gainers: [
          {
            id: 'annul',
            name: 'Orb of Annulment',
            category: 'Currency',
            detailsId: 'orb-of-annulment',
            divineValue: 0.317,
            exaltedValue: 102.36,
            chaosValue: 7.73,
            volumeDivine: 10702,
            changePct: 106.4,
            sparkline: [10, 40, 106.4],
            poeNinjaUrl: 'https://poe.ninja/poe2/economy/conquerorsofwraeclast/currency/orb-of-annulment',
          },
        ],
        decliners: [
          {
            id: 'bad-url-item',
            name: 'Sanitized Item',
            category: 'Currency',
            detailsId: 'sanitized',
            divineValue: 0.01,
            exaltedValue: 3.2,
            chaosValue: 0.24,
            volumeDivine: 500,
            changePct: -50,
            sparkline: [-10, -50],
            poeNinjaUrl: 'https://evil.example.com/phish',
          },
        ],
      },
      categories: [
        {
          id: 'Currency',
          label: 'Currency',
          slug: 'currency',
          poeNinjaUrl: 'https://poe.ninja/poe2/economy/conquerorsofwraeclast/currency',
          items: [
            {
              id: 'divine',
              name: 'Divine Orb',
              category: 'Currency',
              detailsId: 'divine-orb',
              divineValue: 1,
              exaltedValue: 322.9,
              chaosValue: 24.38,
              volumeDivine: 214649,
              changePct: 16.44,
              sparkline: [0, 8, 16.44],
              poeNinjaUrl: 'https://poe.ninja/poe2/economy/conquerorsofwraeclast/currency/divine-orb',
            },
          ],
        },
      ],
    })

    expect(parsed.league).toBe('Conquerors of Wraeclast')
    expect(parsed.rates.exaltedPerDivine).toBe(322.9)
    expect(parsed.history).toHaveLength(2)
    expect(parsed.topMovers.gainers[0]?.name).toBe('Orb of Annulment')
    // Non-poe.ninja URL falls back safely to https://poe.ninja
    expect(parsed.topMovers.decliners[0]?.poeNinjaUrl).toBe('https://poe.ninja')
  })

  it('rejects unsupported versions and formats numbers clearly', () => {
    expect(() => parseEconomySnapshot({ version: 2 })).toThrow(/Unsupported/)
    expect(formatDivine(1496)).toBe('1496.0')
    expect(formatDivine(1.85)).toBe('1.85')
    expect(formatDivine(0.04101)).toBe('0.041')
    expect(formatDivine(0.003097)).toBe('0.0031')
    expect(formatChange(16.44)).toBe('+16.4%')
    expect(formatChange(-63.03)).toBe('-63.0%')
    expect(formatChange(null)).toBe('—')
  })
})
