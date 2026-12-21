import type { EconomyCategory, EconomyItem, EconomyRatePoint, EconomySnapshot } from './types'

export const ECONOMY_SNAPSHOT_PATH = '/data/economy/latest.json'

function safePoeNinjaUrl(value: unknown, fallback = 'https://poe.ninja'): string {
  if (typeof value !== 'string') return fallback
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && (url.hostname === 'poe.ninja' || url.hostname.endsWith('.poe.ninja'))) {
      return url.toString()
    }
  } catch {
    // Ignore invalid URL
  }
  return fallback
}

function asNumberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function parseItem(raw: unknown): EconomyItem | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const row = raw as Record<string, unknown>
  if (typeof row.id !== 'string' || typeof row.name !== 'string') return null
  const divineValue = asNumberOrNull(row.divineValue)
  if (divineValue === null) return null
  const sparkline = Array.isArray(row.sparkline)
    ? row.sparkline.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    : []
  return {
    id: row.id,
    name: row.name,
    category: typeof row.category === 'string' ? row.category : 'Currency',
    detailsId: typeof row.detailsId === 'string' ? row.detailsId : row.id,
    divineValue,
    exaltedValue: asNumberOrNull(row.exaltedValue),
    chaosValue: asNumberOrNull(row.chaosValue),
    volumeDivine: asNumberOrNull(row.volumeDivine) ?? 0,
    changePct: asNumberOrNull(row.changePct),
    sparkline,
    poeNinjaUrl: safePoeNinjaUrl(row.poeNinjaUrl),
  }
}

function parseCategory(raw: unknown): EconomyCategory | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const row = raw as Record<string, unknown>
  if (typeof row.id !== 'string' || typeof row.label !== 'string') return null
  const items = Array.isArray(row.items)
    ? row.items.map(parseItem).filter((item): item is EconomyItem => item !== null)
    : []
  return {
    id: row.id,
    label: row.label,
    slug: typeof row.slug === 'string' ? row.slug : row.id.toLowerCase(),
    poeNinjaUrl: safePoeNinjaUrl(row.poeNinjaUrl),
    items,
  }
}

function parseHistoryPoint(raw: unknown): EconomyRatePoint | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const row = raw as Record<string, unknown>
  if (typeof row.timestamp !== 'string' || !row.timestamp.trim()) return null
  return {
    timestamp: row.timestamp,
    exaltedPerDivine: asNumberOrNull(row.exaltedPerDivine),
    chaosPerDivine: asNumberOrNull(row.chaosPerDivine),
  }
}

export function parseEconomySnapshot(raw: unknown): EconomySnapshot {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Economy snapshot must be a JSON object.')
  }
  const record = raw as Record<string, unknown>
  if (record.version !== 1) {
    throw new Error('Unsupported economy snapshot version.')
  }
  if (typeof record.league !== 'string' || !record.league.trim()) {
    throw new Error('Economy snapshot is missing league.')
  }
  if (typeof record.fetchedAt !== 'string' || !record.fetchedAt.trim()) {
    throw new Error('Economy snapshot is missing fetchedAt.')
  }

  const observedOn =
    typeof record.observedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.observedOn)
      ? record.observedOn
      : record.fetchedAt.slice(0, 10)

  const sourceRec =
    record.source && typeof record.source === 'object' && !Array.isArray(record.source)
      ? (record.source as Record<string, unknown>)
      : {}
  const ratesRec =
    record.rates && typeof record.rates === 'object' && !Array.isArray(record.rates)
      ? (record.rates as Record<string, unknown>)
      : {}
  const moversRec =
    record.topMovers && typeof record.topMovers === 'object' && !Array.isArray(record.topMovers)
      ? (record.topMovers as Record<string, unknown>)
      : {}

  const categories = Array.isArray(record.categories)
    ? record.categories.map(parseCategory).filter((cat): cat is EconomyCategory => cat !== null)
    : []
  const history = Array.isArray(record.history)
    ? record.history.map(parseHistoryPoint).filter((pt): pt is EconomyRatePoint => pt !== null)
    : []

  const gainers = Array.isArray(moversRec.gainers)
    ? moversRec.gainers.map(parseItem).filter((item): item is EconomyItem => item !== null)
    : []
  const decliners = Array.isArray(moversRec.decliners)
    ? moversRec.decliners.map(parseItem).filter((item): item is EconomyItem => item !== null)
    : []

  return {
    version: 1,
    league: record.league.trim(),
    leagueSlug:
      typeof record.leagueSlug === 'string' && record.leagueSlug.trim()
        ? record.leagueSlug.trim()
        : record.league.toLowerCase().replace(/[^a-z0-9]+/g, ''),
    fetchedAt: record.fetchedAt,
    observedOn,
    source: {
      name: typeof sourceRec.name === 'string' ? sourceRec.name : 'poe.ninja',
      url: safePoeNinjaUrl(sourceRec.url),
    },
    rates: {
      exaltedPerDivine: asNumberOrNull(ratesRec.exaltedPerDivine),
      chaosPerDivine: asNumberOrNull(ratesRec.chaosPerDivine),
    },
    history,
    topMovers: { gainers, decliners },
    categories,
  }
}

export function formatDivine(value: number): string {
  if (value >= 10) return value.toFixed(1)
  if (value >= 1) return value.toFixed(2)
  if (value >= 0.01) return value.toFixed(3)
  return value.toFixed(4)
}

export function formatChange(changePct: number | null): string {
  if (changePct === null) return '—'
  const sign = changePct > 0 ? '+' : ''
  return `${sign}${changePct.toFixed(1)}%`
}
