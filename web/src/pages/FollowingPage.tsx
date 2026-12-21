import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import OutboundLink from '../components/OutboundLink'
import PageHeader from '../components/PageHeader'
import { content } from '../content/loadContent'
import {
  addCustom,
  followsAsJson,
  importFollowsJson,
  replaceFollows,
  resetFollows,
  unfollow,
  useFollowList,
} from '../follow/browser'
import {
  buildFollowShareUrl,
  decodeFollowShareToken,
  extractShareTokenFromHash,
  mergeFollowLists,
} from '../follow/share'
import { customUrlProblems } from '../follow/storage'
import type { CustomFollow, FollowList } from '../follow/types'

const blank = {
  type: 'streamer' as CustomFollow['type'],
  displayName: '',
  accountName: '',
  characterName: '',
  platformUrl: '',
  poeNinjaUrl: '',
  solvedExileUrl: '',
  notes: '',
}

export default function FollowingPage() {
  const follows = useFollowList()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [importNote, setImportNote] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [pendingShared, setPendingShared] = useState<FollowList | null>(null)
  const [sharedError, setSharedError] = useState('')

  useEffect(() => {
    const token = extractShareTokenFromHash(location.hash)
    if (!token) return
    try {
      const parsed = decodeFollowShareToken(token)
      setPendingShared(parsed)
      setSharedError('')
    } catch (err) {
      setPendingShared(null)
      setSharedError(err instanceof Error ? err.message : 'Could not read that share link.')
    }
  }, [location.hash])

  function clearShareHash() {
    setPendingShared(null)
    setSharedError('')
    if (location.hash) {
      navigate(location.pathname, { replace: true })
    }
  }

  function applyShared(mode: 'merge' | 'replace') {
    if (!pendingShared) return
    if (mode === 'merge') {
      replaceFollows(mergeFollowLists(follows, pendingShared))
      setImportNote(`Merged ${pendingShared.entries.length} shared entry(ies).`)
    } else {
      replaceFollows(pendingShared)
      setImportNote(`Replaced with ${pendingShared.entries.length} shared entry(ies).`)
    }
    clearShareHash()
  }

  async function copyShareLink() {
    if (follows.entries.length === 0) {
      setImportNote('Add at least one follow before creating a share link.')
      return
    }
    try {
      const url = buildFollowShareUrl(follows, window.location.origin, '/following')
      setShareUrl(url)
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        setImportNote('Share link copied to clipboard. The list lives in the URL fragment only.')
      } else {
        setImportNote('Share link generated below. Copy it from the box.')
      }
    } catch (err) {
      setImportNote(err instanceof Error ? err.message : 'Could not build share link.')
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!form.displayName.trim()) {
      setError('Add a display name.')
      return
    }
    const problems = customUrlProblems(form)
    if (problems.length > 0) {
      setError(problems[0] ?? 'Check the links.')
      return
    }
    addCustom(form)
    setForm(blank)
    setError('')
  }

  function download() {
    const blob = new Blob([followsAsJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'siege-notes-follows.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  function onImport(file: File | undefined) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importFollowsJson(String(reader.result ?? ''))
        setImportNote('Imported.')
      } catch (err) {
        setImportNote(err instanceof Error ? err.message : 'Could not import that file.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Following"
        intro="Saved in this browser only. A later version could store this on a server. This one does not."
      />
      <p className="text-sm">
        <Link to="/streamers" className="text-brass-300 underline underline-offset-2">
          Back to the streamer index
        </Link>
      </p>
      {sharedError ? (
        <div className="rounded-lg border border-amber-700/70 bg-ink-900 p-4 text-sm text-amber-100">
          <p>{sharedError}</p>
          <button type="button" className="mt-2 text-brass-300 underline" onClick={clearShareHash}>
            Dismiss
          </button>
        </div>
      ) : null}
      {pendingShared ? (
        <div className="rounded-lg border border-brass-500/70 bg-ink-900 p-4 text-sm">
          <p className="font-medium text-paper-50">
            Shared follow list ({pendingShared.entries.length}{' '}
            {pendingShared.entries.length === 1 ? 'entry' : 'entries'})
          </p>
          <p className="mt-1 text-paper-300">
            This link carries a follow list in its URL fragment. Nothing is sent to a server.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded border border-brass-500 px-3 py-1 text-brass-300 hover:bg-brass-500/15"
              onClick={() => applyShared('merge')}
            >
              Merge into this browser
            </button>
            <button
              type="button"
              className="rounded border border-ink-800 px-3 py-1 text-paper-300 hover:border-brass-500"
              onClick={() => applyShared('replace')}
            >
              Replace my list
            </button>
            <button type="button" className="text-paper-300 underline" onClick={clearShareHash}>
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
      {follows.entries.length === 0 ? (
        <p className="text-paper-300">You are not following anyone in this browser yet.</p>
      ) : (
        <ul className="space-y-3">
          {follows.entries.map((entry) => {
            if (entry.type === 'index') {
              const streamer = content.streamers.find((item) => item.id === entry.streamerId)
              return (
                <li key={entry.id} className="rounded-lg border border-ink-800 bg-ink-900 p-3">
                  <p className="text-paper-50">{streamer ? streamer.name : 'Removed from the index'}</p>
                  <button type="button" className="mt-2 text-sm text-brass-300 underline" onClick={() => unfollow(entry.id)}>
                    Unfollow
                  </button>
                </li>
              )
            }
            return (
              <li key={entry.id} className="rounded-lg border border-ink-800 bg-ink-900 p-3">
                <p className="text-paper-50">
                  {entry.displayName}{' '}
                  <span className="text-xs uppercase text-paper-300">{entry.type}</span>
                </p>
                {entry.accountName ? <p className="text-sm text-paper-300">Account {entry.accountName}</p> : null}
                {entry.characterName ? <p className="text-sm text-paper-300">Character {entry.characterName}</p> : null}
                {entry.notes ? <p className="text-sm text-paper-300">{entry.notes}</p> : null}
                <div className="mt-1 flex flex-col gap-1 text-sm">
                  {entry.platformUrl ? <OutboundLink href={entry.platformUrl}>Platform</OutboundLink> : null}
                  {entry.poeNinjaUrl ? <OutboundLink href={entry.poeNinjaUrl}>via poe.ninja</OutboundLink> : null}
                  {entry.solvedExileUrl ? <OutboundLink href={entry.solvedExileUrl}>via Solved Exile</OutboundLink> : null}
                </div>
                <button type="button" className="mt-2 text-sm text-brass-300 underline" onClick={() => unfollow(entry.id)}>
                  Remove
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-ink-800 bg-ink-900 p-4">
        <h2 className="font-display text-xl text-paper-50">Add your own</h2>
        <label className="block text-sm text-paper-300">
          Type
          <select
            className="mt-1 w-full rounded bg-ink-950 p-2 text-paper-50"
            value={form.type}
            onChange={(event) => setForm({ ...form, type: event.target.value as CustomFollow['type'] })}
          >
            <option value="streamer">Streamer</option>
            <option value="character">Character</option>
          </select>
        </label>
        <Field label="Display name" value={form.displayName} onChange={(displayName) => setForm({ ...form, displayName })} />
        <Field label="Account name (optional)" value={form.accountName} onChange={(accountName) => setForm({ ...form, accountName })} />
        <Field label="Character name (optional)" value={form.characterName} onChange={(characterName) => setForm({ ...form, characterName })} />
        <Field label="Twitch or YouTube link (optional)" value={form.platformUrl} onChange={(platformUrl) => setForm({ ...form, platformUrl })} />
        <Field label="poe.ninja link (optional)" value={form.poeNinjaUrl} onChange={(poeNinjaUrl) => setForm({ ...form, poeNinjaUrl })} />
        <Field label="Solved Exile link (optional)" value={form.solvedExileUrl} onChange={(solvedExileUrl) => setForm({ ...form, solvedExileUrl })} />
        <label className="block text-sm text-paper-300">
          Notes
          <textarea
            className="mt-1 w-full rounded bg-ink-950 p-2 text-paper-50"
            value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
          />
        </label>
        {error ? <p className="text-sm text-amber-100">{error}</p> : null}
        <button type="submit" className="rounded border border-brass-500 px-3 py-1 text-sm text-brass-300">
          Save in this browser
        </button>
      </form>

      <div className="flex flex-wrap gap-3 text-sm">
        <button type="button" className="text-brass-300 underline" onClick={copyShareLink}>
          Copy share link
        </button>
        <button type="button" className="text-brass-300 underline" onClick={download}>
          Export JSON
        </button>
        <label className="cursor-pointer text-brass-300 underline">
          Import JSON
          <input
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={(event) => onImport(event.target.files?.[0])}
          />
        </label>
        <button type="button" className="text-brass-300 underline" onClick={() => resetFollows()}>
          Clear this browser
        </button>
      </div>
      {shareUrl ? (
        <label className="block text-xs text-paper-300">
          Shareable link (encoded in the URL fragment only — never uploaded)
          <input
            readOnly
            value={shareUrl}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-1 w-full rounded border border-ink-800 bg-ink-950 p-2 font-mono text-xs text-paper-100"
          />
        </label>
      ) : null}
      {importNote ? <p className="text-sm text-paper-300">{importNote}</p> : null}
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm text-paper-300">
      {label}
      <input
        className="mt-1 w-full rounded bg-ink-950 p-2 text-paper-50"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
