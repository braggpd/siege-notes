// The footer must use this sentence unchanged. Grinding Gear Games asks
// for this wording on fan sites. Do not shorten it or swap the apostrophe.
export const DISCLAIMER =
  "This product isn't affiliated with or endorsed by Grinding Gear Games in any way."

// Shown with the sentence above once the site hotlinks official art.
export const IMAGE_DISCLAIMER =
  'Siege Notes is an unofficial fan site, not affiliated with or endorsed by Grinding Gear Games. Path of Exile and related images are the property of Grinding Gear Games.'

export interface PageLink {
  id: string
  label: string
  path: string
}

// Header links. When you add a page, put it here and add a <Route> in App.tsx.
export const PAGES: PageLink[] = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'factions', label: 'Factions', path: '/factions' },
  { id: 'castles', label: 'Castles', path: '/castles' },
  { id: 'reforging', label: 'Reforging', path: '/reforging' },
  { id: 'commanders', label: 'Commanders', path: '/commanders' },
  { id: 'sieges', label: 'Sieges', path: '/sieges' },
  { id: 'streamers', label: 'Streamers', path: '/streamers' },
  { id: 'following', label: 'Following', path: '/following' },
  { id: 'economy', label: 'Economy', path: '/economy' },
  { id: 'sources', label: 'Sources', path: '/sources' },
  { id: 'changelog', label: 'Changelog', path: '/changelog' },
]

// Format a content date without shifting the calendar day in US timezones.
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return iso
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}
