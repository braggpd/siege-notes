import { describe, expect, it } from 'vitest'
import type { KeyValueStore } from '../follow/storage'
import {
  addCustomCastleEntry,
  createCastleStore,
  parseCastleChecklist,
  removeCustomCastleEntry,
  setSeededCastle,
  updateCustomCastleEntry,
} from './storage'
import { EMPTY_CASTLE_STATE } from './types'

function memory(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

describe('castle checklist store', () => {
  it('reads, writes, and resets state in localStorage', () => {
    const store = createCastleStore(memory())
    expect(store.read()).toEqual(EMPTY_CASTLE_STATE)

    let state = setSeededCastle(store.read(), 'castle-001', {
      status: 'captured',
      note: 'Good rarity bonus',
      customName: 'North Gate Keep',
    })
    state = addCustomCastleEntry(
      state,
      {
        displayName: 'Extra Castle 101',
        region: 'East Atlas',
        status: 'sieging',
        note: 'Found beyond the 100 rows',
      },
      'custom-101',
    )
    store.write(state)

    const loaded = store.read()
    expect(loaded.seeded['castle-001']).toEqual({
      customName: 'North Gate Keep',
      status: 'captured',
      note: 'Good rarity bonus',
    })
    expect(loaded.custom).toHaveLength(1)
    expect(loaded.custom[0]?.displayName).toBe('Extra Castle 101')

    store.reset()
    expect(store.read()).toEqual(EMPTY_CASTLE_STATE)
  })

  it('prunes unmodified seeded rows and updates or removes custom castles', () => {
    let state = setSeededCastle(EMPTY_CASTLE_STATE, 'castle-002', { status: 'noted', note: 'Spotted' })
    expect(state.seeded['castle-002']).toBeDefined()

    state = setSeededCastle(state, 'castle-002', { status: 'unseen', note: '' })
    expect(state.seeded['castle-002']).toBeUndefined()

    state = addCustomCastleEntry(
      state,
      { displayName: 'Castle 101', region: '', status: 'noted', note: '' },
      'c-101',
    )
    state = updateCustomCastleEntry(state, 'c-101', { status: 'lost', note: 'Retake tonight' })
    expect(state.custom[0]).toEqual({
      id: 'c-101',
      displayName: 'Castle 101',
      region: '',
      status: 'lost',
      note: 'Retake tonight',
    })

    state = removeCustomCastleEntry(state, 'c-101')
    expect(state.custom).toEqual([])
  })

  it('recovers safely from corrupted storage payloads', () => {
    const backing = memory()
    backing.setItem('siege-notes.castles.v1', '{not json')
    const store = createCastleStore(backing)
    expect(store.read()).toEqual(EMPTY_CASTLE_STATE)

    expect(() => parseCastleChecklist('{"version": 2}')).toThrow()
  })
})
