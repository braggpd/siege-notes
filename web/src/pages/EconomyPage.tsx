import { useEffect, useMemo, useState } from 'react'
import OutboundLink from '../components/OutboundLink'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import {
  ECONOMY_SNAPSHOT_PATH,
  formatChange,
  formatDivine,
  parseEconomySnapshot,
} from '../economy/parse'
import type { EconomyItem, EconomyRatePoint, EconomySnapshot } from '../economy/types'

type SortKey = 'volume' | 'value' | 'change'

function Sparkline({ points, positive }: { points: number[]; positive: boolean }) {
  if (points.length < 2) return <span className="text-xs text-paper-300">—</span>
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = max - min || 1
  const width = 76
  const height = 22
  const coords = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * width
      const y = height - ((val - min) / span) * (height - 4) - 2
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="inline-block align-middle"
    >
      <polyline
        fill="none"
        stroke={positive ? '#6ee7b7' : '#fda4af'}
        strokeWidth="1.5"
        points={coords}
      />
    </svg>
  )
}

function RateHistoryChart({ history }: { history: EconomyRatePoint[] }) {
  const valid = history.filter((pt) => pt.exaltedPerDivine !== null)
  if (valid.length < 2) {
    return (
      <p className="mt-2 text-xs text-paper-300">
        Trend chart appears automatically once at least two scheduled snapshots have been collected.
      </p>
    )
  }

  const values = valid.map((pt) => pt.exaltedPerDivine as number)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const width = 520
  const height = 110
  const padX = 8
  const padY = 12
  const coords = valid
    .map((pt, idx) => {
      const x = padX + (idx / (valid.length - 1)) * (width - padX * 2)
      const y = height - padY - (((pt.exaltedPerDivine as number) - min) / span) * (height - padY * 2)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <div className="mt-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-28 w-full rounded border border-ink-800 bg-ink-950/70"
        role="img"
        aria-label={`Exalted per Divine trend from ${min.toFixed(1)} to ${max.toFixed(1)} across ${valid.length} snapshots`}
      >
        <polyline fill="none" stroke="#d4a359" strokeWidth="2" points={coords} />
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-paper-300">
        <span>Low: {min.toFixed(1)} Ex / Div</span>
        <span>{valid.length} snapshots</span>
        <span>High: {max.toFixed(1)} Ex / Div</span>
      </div>
    </div>
  )
}

function MoverList({
  title,
  items,
  positive,
}: {
  title: string
  items: EconomyItem[]
  positive: boolean
}) {
  return (
    <div className="rounded-lg border border-ink-800 bg-ink-900 p-4">
      <h3 className="font-display text-xl text-paper-50">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-paper-300">No high-volume movers in this snapshot.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((item) => (
            <li
              key={`${item.category}-${item.id}`}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-800/70 pb-2 last:border-b-0 last:pb-0"
            >
              <div className="min-w-0">
                <OutboundLink href={item.poeNinjaUrl}>{item.name}</OutboundLink>
                <p className="text-xs text-paper-300">
                  {formatDivine(item.divineValue)} Div
                  {item.exaltedValue !== null ? ` · ${item.exaltedValue.toFixed(1)} Ex` : ''} ·{' '}
                  {item.category}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Sparkline points={item.sparkline} positive={positive} />
                <span
                  className={
                    positive ? 'font-mono text-xs text-emerald-300' : 'font-mono text-xs text-rose-300'
                  }
                >
                  {formatChange(item.changePct)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function EconomyPage() {
  const [snapshot, setSnapshot] = useState<EconomySnapshot | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading')
  const [activeCategory, setActiveCategory] = useState('Currency')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('volume')

  useEffect(() => {
    let cancelled = false
    fetch(ECONOMY_SNAPSHOT_PATH, { cache: 'no-cache' })
      .then(async (resp) => {
        if (resp.status === 404) {
          if (!cancelled) setState('missing')
          return
        }
        const contentType = resp.headers.get('content-type') || ''
        if (!resp.ok || !contentType.includes('application/json')) {
          // CloudFront SPA fallback returns index.html with 200 when no snapshot file exists yet.
          if (!cancelled) setState('missing')
          return
        }
        const data: unknown = await resp.json()
        const parsed = parseEconomySnapshot(data)
        if (!cancelled) {
          setSnapshot(parsed)
          setActiveCategory(parsed.categories[0]?.id ?? 'Currency')
          setState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) setState('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const currentCategory = useMemo(() => {
    if (!snapshot) return null
    return snapshot.categories.find((cat) => cat.id === activeCategory) ?? snapshot.categories[0] ?? null
  }, [snapshot, activeCategory])

  const filteredItems = useMemo(() => {
    if (!currentCategory) return []
    const needle = query.trim().toLowerCase()
    const matching = needle
      ? currentCategory.items.filter((item) => item.name.toLowerCase().includes(needle))
      : [...currentCategory.items]
    matching.sort((a, b) => {
      if (sortBy === 'value') return b.divineValue - a.divineValue
      if (sortBy === 'change') return (b.changePct ?? -Infinity) - (a.changePct ?? -Infinity)
      return b.volumeDivine - a.volumeDivine
    })
    return matching
  }, [currentCategory, query, sortBy])

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader
        title="Economy Pulse"
        intro="Cached league-start currency and item trends from poe.ninja's public PoE2 economy endpoints. Visitors read only Siege Notes' cached snapshot; this page never queries poe.ninja from your browser."
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink-800 bg-ink-900/70 px-4 py-3 text-xs text-paper-300">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={snapshot ? 'observed' : 'tbd'}
            observedOn={snapshot?.observedOn}
          />
          <span>
            Economy data from{' '}
            <OutboundLink href={snapshot?.source.url ?? 'https://poe.ninja'}>poe.ninja</OutboundLink>.
            Siege Notes is not affiliated with poe.ninja.
          </span>
        </div>
        {snapshot ? (
          <span>
            League: <strong className="text-paper-100">{snapshot.league}</strong> · Snapshot{' '}
            <time dateTime={snapshot.fetchedAt}>{snapshot.fetchedAt}</time>
          </span>
        ) : null}
      </div>

      {state === 'loading' ? (
        <p className="text-sm text-paper-300">Loading cached economy snapshot...</p>
      ) : null}

      {state === 'missing' ? (
        <section className="rounded-lg border border-dashed border-ink-800 bg-ink-900/60 p-5 text-sm text-paper-300 space-y-2">
          <h2 className="font-display text-2xl text-paper-50">Snapshot not published yet</h2>
          <p>
            No cached snapshot exists at <code className="text-paper-100">{ECONOMY_SNAPSHOT_PATH}</code>{' '}
            yet. The scheduled GitHub Action (<code className="text-paper-100">economy-snapshot.yml</code>)
            stays paused until a courtesy note is sent to the poe.ninja maintainer and repository
            variable <code className="text-paper-100">ENABLE_ECONOMY_SYNC=true</code> is enabled (or
            the workflow is run manually).
          </p>
          <p>
            In the meantime, check live prices directly on{' '}
            <OutboundLink href="https://poe.ninja/poe2/economy">poe.ninja PoE2 Economy</OutboundLink>.
          </p>
        </section>
      ) : null}

      {state === 'error' ? (
        <p className="rounded-lg border border-amber-700/70 bg-ink-900 p-4 text-sm text-amber-100">
          Could not load the cached economy snapshot right now. Try refreshing in a moment, or visit{' '}
          <OutboundLink href="https://poe.ninja/poe2/economy">poe.ninja</OutboundLink> directly.
        </p>
      ) : null}

      {state === 'ready' && snapshot ? (
        <>
          <section className="rounded-lg border border-ink-800 bg-ink-900 p-4">
            <h2 className="font-display text-2xl text-paper-50">Divine exchange rates</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded border border-ink-800 bg-ink-950/70 p-3">
                <p className="text-xs uppercase tracking-wide text-paper-300">Exalted per Divine</p>
                <p className="mt-1 font-display text-3xl text-paper-50">
                  {snapshot.rates.exaltedPerDivine !== null
                    ? `${snapshot.rates.exaltedPerDivine.toFixed(1)} Ex`
                    : 'TBD'}
                </p>
              </div>
              <div className="rounded border border-ink-800 bg-ink-950/70 p-3">
                <p className="text-xs uppercase tracking-wide text-paper-300">Chaos per Divine</p>
                <p className="mt-1 font-display text-3xl text-paper-50">
                  {snapshot.rates.chaosPerDivine !== null
                    ? `${snapshot.rates.chaosPerDivine.toFixed(1)} c`
                    : 'TBD'}
                </p>
              </div>
            </div>
            <RateHistoryChart history={snapshot.history} />
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <MoverList
              title="Top gainers (7d)"
              items={snapshot.topMovers.gainers}
              positive={true}
            />
            <MoverList
              title="Top decliners (7d)"
              items={snapshot.topMovers.decliners}
              positive={false}
            />
          </section>

          <section className="space-y-3 rounded-lg border border-ink-800 bg-ink-900 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {snapshot.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={[
                      'rounded px-2.5 py-1 text-xs transition',
                      currentCategory?.id === cat.id
                        ? 'bg-brass-500/20 text-brass-300'
                        : 'border border-ink-800 text-paper-300 hover:text-paper-50',
                    ].join(' ')}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {currentCategory ? (
                <OutboundLink href={currentCategory.poeNinjaUrl}>
                  View {currentCategory.label} on poe.ninja
                </OutboundLink>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                placeholder="Filter items..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-w-[12rem] flex-1 rounded border border-ink-800 bg-ink-950 px-3 py-1.5 text-sm text-paper-50 placeholder:text-paper-300/60"
              />
              <select
                aria-label="Sort items"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortKey)}
                className="rounded border border-ink-800 bg-ink-950 px-2.5 py-1.5 text-sm text-paper-50"
              >
                <option value="volume">Sort: Volume</option>
                <option value="value">Sort: Divine value</option>
                <option value="change">Sort: 7d change</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-800 text-xs uppercase text-paper-300">
                    <th className="py-2 pr-3">Item</th>
                    <th className="py-2 pr-3 text-right">Divine</th>
                    <th className="py-2 pr-3 text-right">Exalted</th>
                    <th className="py-2 pr-3 text-right">7d</th>
                    <th className="py-2 text-right">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="border-b border-ink-800/60 last:border-b-0">
                      <td className="py-2 pr-3">
                        <OutboundLink href={item.poeNinjaUrl}>{item.name}</OutboundLink>
                      </td>
                      <td className="py-2 pr-3 text-right font-mono text-paper-100">
                        {formatDivine(item.divineValue)}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono text-paper-300">
                        {item.exaltedValue !== null ? item.exaltedValue.toFixed(1) : '—'}
                      </td>
                      <td
                        className={[
                          'py-2 pr-3 text-right font-mono text-xs',
                          (item.changePct ?? 0) >= 0 ? 'text-emerald-300' : 'text-rose-300',
                        ].join(' ')}
                      >
                        {formatChange(item.changePct)}
                      </td>
                      <td className="py-2 text-right">
                        <Sparkline points={item.sparkline} positive={(item.changePct ?? 0) >= 0} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      <p className="text-xs text-paper-300">
        Economy data from <OutboundLink href="https://poe.ninja">poe.ninja</OutboundLink>. Siege
        Notes is not affiliated with poe.ninja. Builds, character profiles, and Path of Building
        endpoints are never called.
      </p>
    </div>
  )
}
