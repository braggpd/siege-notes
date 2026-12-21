export interface EconomyItem {
  id: string
  name: string
  category: string
  detailsId: string
  divineValue: number
  exaltedValue: number | null
  chaosValue: number | null
  volumeDivine: number
  changePct: number | null
  sparkline: number[]
  poeNinjaUrl: string
}

export interface EconomyCategory {
  id: string
  label: string
  slug: string
  poeNinjaUrl: string
  items: EconomyItem[]
}

export interface EconomyRatePoint {
  timestamp: string
  exaltedPerDivine: number | null
  chaosPerDivine: number | null
}

export interface EconomySnapshot {
  version: 1
  league: string
  leagueSlug: string
  fetchedAt: string
  observedOn: string
  source: {
    name: string
    url: string
  }
  rates: {
    exaltedPerDivine: number | null
    chaosPerDivine: number | null
  }
  history: EconomyRatePoint[]
  topMovers: {
    gainers: EconomyItem[]
    decliners: EconomyItem[]
  }
  categories: EconomyCategory[]
}
