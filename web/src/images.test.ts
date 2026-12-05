import { describe, expect, it } from 'vitest'
import { IMAGE_DISCLAIMER, DISCLAIMER } from './site'
import { IMAGE_CREDIT, OFFICIAL_IMAGES, officialImageProblems } from './images'

describe('image policy', () => {
  it('only hotlinks verified official hosts, with a size and a source page', () => {
    expect(OFFICIAL_IMAGES.length).toBeGreaterThan(0)
    expect(officialImageProblems(OFFICIAL_IMAGES)).toEqual([])
    expect(IMAGE_CREDIT).toBe('Image: Grinding Gear Games')
    for (const image of OFFICIAL_IMAGES) {
      expect(image.alt).not.toMatch(/logo/i)
    }
  })

  it('rejects a logo on a non-official host', () => {
    const bad = {
      ...OFFICIAL_IMAGES[0],
      id: 'bad',
      src: 'https://example.com/brand/logo.png',
      alt: 'Path of Exile logo',
    }
    const errors = officialImageProblems([bad])
    expect(errors.some((error) => error.includes('host'))).toBe(true)
    expect(errors.some((error) => error.includes('logo'))).toBe(true)
  })
})

describe('fan site disclaimer', () => {
  it('keeps the developer-docs sentence', () => {
    expect(DISCLAIMER).toBe(
      "This product isn't affiliated with or endorsed by Grinding Gear Games in any way.",
    )
  })

  it('states that the images belong to Grinding Gear Games', () => {
    expect(IMAGE_DISCLAIMER).toBe(
      'Siege Notes is an unofficial fan site, not affiliated with or endorsed by Grinding Gear Games. Path of Exile and related images are the property of Grinding Gear Games.',
    )
  })
})
