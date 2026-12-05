// Shared checks for curated links and for links a visitor types in.
// Empty is allowed. A filled-in link must be https on an allowed host.

export type UrlKind = 'platform' | 'poeNinja' | 'solvedExile'

const PLATFORM_HOSTS = ['twitch.tv', 'www.twitch.tv', 'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']
const NINJA_HOSTS = ['poe.ninja', 'www.poe.ninja']
const SOLVED_HOSTS = ['solvedexile.com', 'www.solvedexile.com', 'app.solvedexile.com']

function hostsFor(kind: UrlKind): string[] {
  if (kind === 'platform') return PLATFORM_HOSTS
  if (kind === 'poeNinja') return NINJA_HOSTS
  return SOLVED_HOSTS
}

// Returns an error message, or null when the value is acceptable.
export function urlError(value: string, kind: UrlKind): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return 'Enter a full https link.'
  }
  if (url.protocol !== 'https:') return 'Links have to start with https.'
  if (url.username || url.password) return 'That link is not allowed.'
  const host = url.hostname.toLowerCase()
  if (!hostsFor(kind).includes(host)) {
    if (kind === 'platform') return 'Platform links have to be on Twitch or YouTube.'
    if (kind === 'poeNinja') return 'poe.ninja links have to be on poe.ninja.'
    return 'Solved Exile links have to be on solvedexile.com or app.solvedexile.com.'
  }
  return null
}
