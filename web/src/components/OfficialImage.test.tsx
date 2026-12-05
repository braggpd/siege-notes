/**
 * @vitest-environment happy-dom
 */
import { act, createElement } from 'react'

// React 18 warns if act() runs without this flag outside a test renderer.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
import { createRoot, type Root } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { IMAGE_CREDIT, type OfficialImage } from '../images'
import OfficialImageView from './OfficialImage'

const sample: OfficialImage = {
  id: 'sample',
  placement: 'Test',
  src: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel4.webp?key=test',
  alt: 'Castle spires from the full release page',
  sourcePage: 'https://pathofexile2.com/fullrelease',
  sourceLabel: 'Path of Exile 2 full release page',
  width: 1920,
  height: 776,
  objectPosition: 'center',
}

describe('official image fallback', () => {
  it('drops a failed hotlink and keeps the panel', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    let root: Root
    await act(async () => {
      root = createRoot(host)
      root.render(createElement(OfficialImageView, { image: sample }))
    })

    const img = host.querySelector('img')
    expect(img).not.toBeNull()
    expect(img?.getAttribute('loading')).toBe('lazy')
    expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer')
    expect(img?.getAttribute('alt')).toContain(IMAGE_CREDIT)
    expect(img?.getAttribute('width')).toBe('1920')
    expect(img?.getAttribute('height')).toBe('776')

    await act(async () => {
      img?.dispatchEvent(new Event('error'))
    })

    expect(host.querySelector('img')).toBeNull()
    const fallback = host.querySelector('[data-testid="image-fallback"]')
    expect(fallback).not.toBeNull()
    expect(host.textContent).toContain(IMAGE_CREDIT)
    expect((fallback as HTMLElement).style.backgroundImage).toContain('gradient')

    await act(async () => {
      root!.unmount()
    })
    host.remove()
  })
})
