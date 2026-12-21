// Official art is hotlinked. Do not download these files into the repo.
// Each URL was re-checked on 2026-12-20: HTTP 200 and content-type image/webp.
// They appear on https://pathofexile2.com/fullrelease. None of them is a logo.

export interface OfficialImage {
  id: string
  /** Where the picture is shown. */
  placement: string
  src: string
  /** What the picture shows. The visible credit is added separately. */
  alt: string
  sourcePage: string
  sourceLabel: string
  width: number
  height: number
  /** CSS object-position, so a wide banner crops toward the art. */
  objectPosition: string
}

export const IMAGE_CREDIT = 'Image: Grinding Gear Games'

export const OFFICIAL_IMAGES: OfficialImage[] = [
  {
    id: 'home-gate',
    placement: 'Home hero',
    src: 'https://web.poecdn.com/protected/image/poe2/orange-campaign-banner_1_1x.webp?v=1794172198386&key=m28WFfpuF17fNOOcfOoziw',
    alt: 'Fortress gate from the Path of Exile 2 full release page',
    sourcePage: 'https://pathofexile2.com/fullrelease',
    sourceLabel: 'Path of Exile 2 full release page',
    width: 3840,
    height: 2230,
    objectPosition: 'center',
  },
  {
    id: 'factions-hall',
    placement: 'Factions header',
    src: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel17.webp?key=CbUPINKRu9EyWMvdZ-SO2g',
    alt: 'Stronghold hall from the Conquerors announcement on the full release page',
    sourcePage: 'https://pathofexile2.com/fullrelease',
    sourceLabel: 'Path of Exile 2 full release page',
    width: 1920,
    height: 776,
    objectPosition: 'right center',
  },
  {
    id: 'castles-spires',
    placement: 'Castles header',
    src: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel4.webp?key=cdFfGtjrxMfOEUQ1U5sYrQ',
    alt: 'Castle spires from the Conquerors announcement on the full release page',
    sourcePage: 'https://pathofexile2.com/fullrelease',
    sourceLabel: 'Path of Exile 2 full release page',
    width: 1920,
    height: 776,
    objectPosition: 'left center',
  },
  {
    id: 'sieges-army',
    placement: 'Sieges header',
    src: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel1.webp?key=B-H0EO15aZa6hCIA6-H64A',
    alt: 'Army before a walled city from the Conquerors announcement on the full release page',
    sourcePage: 'https://pathofexile2.com/fullrelease',
    sourceLabel: 'Path of Exile 2 full release page',
    width: 1920,
    height: 776,
    objectPosition: 'right center',
  },
]

export function officialImageById(id: string): OfficialImage {
  const image = OFFICIAL_IMAGES.find((item) => item.id === id)
  if (!image) throw new Error(`Missing official image "${id}".`)
  return image
}

const OFFICIAL_HOSTS = ['web.poecdn.com', 'pathofexile2.com', 'www.pathofexile.com']

export function officialImageProblems(images: OfficialImage[]): string[] {
  const errors: string[] = []
  const seen = new Set<string>()
  for (const image of images) {
    if (seen.has(image.id)) errors.push(`${image.id} is listed twice.`)
    seen.add(image.id)
    let url: URL
    try {
      url = new URL(image.src)
    } catch {
      errors.push(`${image.id} is not a URL.`)
      continue
    }
    if (url.protocol !== 'https:') errors.push(`${image.id} must be https.`)
    if (!OFFICIAL_HOSTS.includes(url.hostname)) {
      errors.push(`${image.id} is not on a Grinding Gear Games host.`)
    }
    if (/logo/i.test(url.pathname) || /logo/i.test(image.alt)) {
      errors.push(`${image.id} looks like a logo. Leave logos out.`)
    }
    if (image.width < 1 || image.height < 1) errors.push(`${image.id} needs a real size.`)
    if (!image.sourcePage.startsWith('https://')) errors.push(`${image.id} needs a source page.`)
    if (!image.alt.trim()) errors.push(`${image.id} needs alt text.`)
  }
  return errors
}
