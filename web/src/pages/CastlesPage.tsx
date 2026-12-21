import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import FactList from '../components/FactList'
import OfficialImage from '../components/OfficialImage'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import {
  addCustomCastle,
  removeCustomCastle,
  resetCastles,
  updateCustomCastle,
  updateSeededCastle,
  useCastleChecklist,
} from '../castles/browser'
import { CASTLE_STATUSES, type CastleProgressStatus } from '../castles/types'
import { content } from '../content/loadContent'
import { officialImageById } from '../images'

type StatusFilter = 'all' | 'tracked' | CastleProgressStatus

const STATUS_STYLE: Record<CastleProgressStatus, string> = {
  unseen: 'border-ink-800 text-paper-300',
  noted: 'border-sky-700/70 text-sky-200',
  sieging: 'border-amber-600/70 text-amber-200',
  captured: 'border-emerald-700/70 text-emerald-200',
  lost: 'border-rose-700/70 text-rose-200',
}

interface MergedCastleRow {
  id: string
  kind: 'seeded' | 'custom'
  defaultName: string
  displayName: string
  customName: string
  region: string
  status: CastleProgressStatus
  note: string
  contentStatus: 'official' | 'observed' | 'tbd'
}

export default function CastlesPage() {
  const checklist = useCastleChecklist()
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [visibleLimit, setVisibleLimit] = useState(25)
  const [newName, setNewName] = useState('')
  const [newRegion, setNewRegion] = useState('')
  const [newStatus, setNewStatus] = useState<CastleProgressStatus>('noted')
  const [newNote, setNewNote] = useState('')
  const [formError, setFormError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const rows = useMemo<MergedCastleRow[]>(() => {
    const seededRows: MergedCastleRow[] = content.castles.map((castle) => {
      const saved = checklist.seeded[castle.id]
      return {
        id: castle.id,
        kind: 'seeded',
        defaultName: castle.displayName,
        displayName: saved?.customName || castle.displayName,
        customName: saved?.customName || '',
        region: castle.region ?? '',
        status: saved?.status ?? 'unseen',
        note: saved?.note ?? '',
        contentStatus: castle.status,
      }
    })

    const customRows: MergedCastleRow[] = checklist.custom.map((item) => ({
      id: item.id,
      kind: 'custom',
      defaultName: item.displayName,
      displayName: item.displayName,
      customName: item.displayName,
      region: item.region,
      status: item.status,
      note: item.note,
      contentStatus: 'observed',
    }))

    return [...customRows, ...seededRows]
  }, [checklist])

  const counts = useMemo(() => {
    const map: Record<CastleProgressStatus, number> = {
      unseen: 0,
      noted: 0,
      sieging: 0,
      captured: 0,
      lost: 0,
    }
    for (const row of rows) map[row.status] += 1
    return map
  }, [rows])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (filter === 'tracked' && row.status === 'unseen' && row.note.trim() === '') return false
      if (filter !== 'all' && filter !== 'tracked' && row.status !== filter) return false
      if (!needle) return true
      return (
        row.displayName.toLowerCase().includes(needle) ||
        row.defaultName.toLowerCase().includes(needle) ||
        row.region.toLowerCase().includes(needle) ||
        row.note.toLowerCase().includes(needle)
      )
    })
  }, [rows, filter, query])

  const visibleRows = filtered.slice(0, visibleLimit)
  const trackedCount = rows.length - counts.unseen

  function handleAddCustom(event: FormEvent) {
    event.preventDefault()
    if (!newName.trim()) {
      setFormError('Enter a castle name.')
      return
    }
    addCustomCastle({
      displayName: newName.trim(),
      region: newRegion.trim(),
      status: newStatus,
      note: newNote.trim(),
    })
    setNewName('')
    setNewRegion('')
    setNewStatus('noted')
    setNewNote('')
    setFormError('')
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    resetCastles()
    setConfirmReset(false)
  }

  return (
    <div>
      <OfficialImage image={officialImageById('castles-spires')} />
      <div className="mt-6 max-w-4xl space-y-8">
        <PageHeader
          title="Castles"
          intro="The faction war is fought over castles on the Atlas. The two official pages do not use the same number, so both are shown."
        />
        <FactList facts={content.castleClaims} />

        <section className="space-y-4 rounded-lg border border-ink-800 bg-ink-900/70 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl text-paper-50">Your castle checklist</h2>
            <p className="text-xs text-paper-300">
              {trackedCount} tracked of {rows.length} rows ({checklist.custom.length} added)
            </p>
          </div>

          <p className="text-sm text-paper-300">
            Saved in this browser only (<code className="text-paper-100">localStorage</code>).
            Nothing is uploaded or synced. Seeded with {content.castles.length} placeholder rows
            from <code className="text-paper-100">content/castles.json</code>—add extra rows below
            if your Atlas has more than 100. War notes also live on the{' '}
            <Link to="/sieges" className="text-brass-300 underline underline-offset-2">
              Sieges
            </Link>{' '}
            page.
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
            {CASTLE_STATUSES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(filter === item.value ? 'all' : item.value)}
                className={[
                  'rounded border px-2 py-2 text-left transition',
                  filter === item.value
                    ? 'border-brass-500 bg-brass-500/15 text-paper-50'
                    : 'border-ink-800 bg-ink-950/70 text-paper-300 hover:border-ink-700',
                ].join(' ')}
              >
                <div className="uppercase tracking-wide">{item.label}</div>
                <div className="mt-0.5 text-lg font-semibold text-paper-50">
                  {counts[item.value]}
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="min-w-[12rem] flex-1 text-sm text-paper-300">
              <span className="sr-only">Filter castles</span>
              <input
                type="search"
                placeholder="Search castle name, region, or note..."
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setVisibleLimit(25)
                }}
                className="w-full rounded border border-ink-800 bg-ink-950 px-3 py-1.5 text-sm text-paper-50 placeholder:text-paper-300/60"
              />
            </label>
            <label className="text-sm text-paper-300">
              <span className="sr-only">Status filter</span>
              <select
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value as StatusFilter)
                  setVisibleLimit(25)
                }}
                className="rounded border border-ink-800 bg-ink-950 px-2.5 py-1.5 text-sm text-paper-50"
              >
                <option value="all">All ({rows.length})</option>
                <option value="tracked">Tracked only ({trackedCount})</option>
                {CASTLE_STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label} ({counts[item.value]})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="rounded border border-ink-800 px-2.5 py-1.5 text-xs text-brass-300 hover:border-brass-500"
            >
              {confirmReset ? 'Click again to clear all' : 'Clear this browser'}
            </button>
            {confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-paper-300 underline"
              >
                Cancel
              </button>
            ) : null}
          </div>

          <form
            onSubmit={handleAddCustom}
            className="rounded border border-dashed border-ink-800 bg-ink-950/60 p-3"
          >
            <h3 className="text-sm font-medium text-paper-50">
              Add a castle row (for &ldquo;over 100&rdquo; or named castles you find)
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Castle name"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                className="rounded border border-ink-800 bg-ink-950 px-2.5 py-1.5 text-sm text-paper-50 placeholder:text-paper-300/60"
              />
              <input
                type="text"
                placeholder="Region (optional)"
                value={newRegion}
                onChange={(event) => setNewRegion(event.target.value)}
                className="rounded border border-ink-800 bg-ink-950 px-2.5 py-1.5 text-sm text-paper-50 placeholder:text-paper-300/60"
              />
              <select
                value={newStatus}
                onChange={(event) => setNewStatus(event.target.value as CastleProgressStatus)}
                aria-label="New castle status"
                className="rounded border border-ink-800 bg-ink-950 px-2.5 py-1.5 text-sm text-paper-50"
              >
                {CASTLE_STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded border border-brass-500 px-3 py-1.5 text-sm text-brass-300 hover:bg-brass-500/15"
              >
                Add castle
              </button>
            </div>
            <input
              type="text"
              placeholder="Short note (optional)"
              value={newNote}
              onChange={(event) => setNewNote(event.target.value)}
              className="mt-2 w-full rounded border border-ink-800 bg-ink-950 px-2.5 py-1.5 text-sm text-paper-50 placeholder:text-paper-300/60"
            />
            {formError ? <p className="mt-1 text-xs text-amber-200">{formError}</p> : null}
          </form>

          {filtered.length === 0 ? (
            <p className="py-4 text-sm text-paper-300">No castles match that filter.</p>
          ) : (
            <ul className="space-y-2">
              {visibleRows.map((row) => (
                <li
                  key={row.id}
                  className="rounded border border-ink-800 bg-ink-950/80 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-paper-50">{row.displayName}</span>
                      {row.kind === 'seeded' && row.customName ? (
                        <span className="text-xs text-paper-300">({row.defaultName})</span>
                      ) : null}
                      {row.region ? (
                        <span className="text-xs text-paper-300">· {row.region}</span>
                      ) : null}
                      {row.kind === 'custom' ? (
                        <span className="rounded border border-ink-800 px-1.5 py-0.5 text-[11px] uppercase text-paper-300">
                          Added locally
                        </span>
                      ) : (
                        <StatusBadge status={row.contentStatus} />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${row.displayName}`}
                        value={row.status}
                        onChange={(event) => {
                          const nextStatus = event.target.value as CastleProgressStatus
                          if (row.kind === 'seeded') {
                            updateSeededCastle(row.id, { status: nextStatus })
                          } else {
                            updateCustomCastle(row.id, { status: nextStatus })
                          }
                        }}
                        className={[
                          'rounded border bg-ink-900 px-2 py-1 text-xs',
                          STATUS_STYLE[row.status],
                        ].join(' ')}
                      >
                        {CASTLE_STATUSES.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                      {row.kind === 'custom' ? (
                        <button
                          type="button"
                          onClick={() => removeCustomCastle(row.id)}
                          className="text-xs text-brass-300 underline"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {row.kind === 'seeded' ? (
                      <input
                        type="text"
                        aria-label={`Local label for ${row.defaultName}`}
                        placeholder="Rename locally (optional)"
                        value={row.customName}
                        onChange={(event) =>
                          updateSeededCastle(row.id, { customName: event.target.value })
                        }
                        className="rounded border border-ink-800 bg-ink-900 px-2 py-1 text-xs text-paper-50 placeholder:text-paper-300/50"
                      />
                    ) : null}
                    <input
                      type="text"
                      aria-label={`Notes for ${row.displayName}`}
                      placeholder="Short note (faction bonus, layout, drops...)"
                      value={row.note}
                      onChange={(event) => {
                        if (row.kind === 'seeded') {
                          updateSeededCastle(row.id, { note: event.target.value })
                        } else {
                          updateCustomCastle(row.id, { note: event.target.value })
                        }
                      }}
                      className={[
                        'rounded border border-ink-800 bg-ink-900 px-2 py-1 text-xs text-paper-50 placeholder:text-paper-300/50',
                        row.kind === 'seeded' ? 'sm:col-span-2' : 'sm:col-span-3',
                      ].join(' ')}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {filtered.length > visibleLimit ? (
            <div className="flex items-center justify-between pt-2 text-xs text-paper-300">
              <span>
                Showing {visibleRows.length} of {filtered.length} matching rows
              </span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((n) => n + 25)}
                  className="text-brass-300 underline"
                >
                  Show 25 more
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleLimit(filtered.length)}
                  className="text-brass-300 underline"
                >
                  Show all {filtered.length}
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}
