import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import OutboundLink from '../components/OutboundLink'
import PageHeader from '../components/PageHeader'
import { content } from '../content/loadContent'
import {
  addCustom,
  followsAsJson,
  importFollowsJson,
  resetFollows,
  unfollow,
  useFollowList,
} from '../follow/browser'
import { customUrlProblems } from '../follow/storage'
import type { CustomFollow } from '../follow/types'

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
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [importNote, setImportNote] = useState('')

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
        <button type="button" className="text-brass-300 underline" onClick={download}>
          Export JSON
        </button>
        <label className="text-brass-300 underline">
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
