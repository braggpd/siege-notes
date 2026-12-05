import type { Fact } from './types'

// Content markdown is a small format on purpose, so it can be checked by
// the unit test and edited in a text editor.
//
//   :::official id=example title="Short title" sources=full-release
//   The sentence players should read.
//   :::
//
// The word after ::: is the status. Put it right after the colons.
// Tokens are optional:
//   id=example              stable id used by tests and cross-links
//   title="Short title"     quotes are required when the title has spaces
//   sources=full-release,press-release
//   observed=YYYY-MM-DD     required when the status is observed
//
// A source entry also has its own line inside the block:
//   url: https://example.com

function tokensFrom(raw: string): Record<string, string> {
  const tokens: Record<string, string> = {}
  const pattern = /(\w+)=(?:"([^"]*)"|(\S+))/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(raw)) !== null) {
    tokens[match[1] ?? ''] = match[2] ?? match[3] ?? ''
  }
  return tokens
}

function titleFromToken(value: string | undefined): string | undefined {
  const text = value?.trim()
  return text ? text : undefined
}

function splitUrl(body: string): { text: string; url?: string } {
  const kept: string[] = []
  let url: string | undefined
  for (const line of body.split('\n')) {
    const match = line.match(/^url:\s*(https:\/\/\S+)\s*$/)
    if (match) {
      url = match[1]
    } else {
      kept.push(line)
    }
  }
  return { text: kept.join('\n').trim(), url }
}

export function parseFacts(markdown: string, fileLabel: string): Fact[] {
  const normalized = markdown.replace(/\r\n/g, '\n')
  const markers = normalized.match(/^:::/gm) ?? []
  if (markers.length % 2 !== 0) {
    throw new Error(`${fileLabel} has an unclosed ::: block.`)
  }

  const facts: Fact[] = []
  const pattern = /^:::([A-Za-z]+)([^\n]*)\n([\s\S]*?)^:::[ \t]*$/gm
  let match: RegExpExecArray | null
  let index = 0
  while ((match = pattern.exec(normalized)) !== null) {
    index += 1
    const tokens = tokensFrom(match[2] ?? '')
    const { text, url } = splitUrl(match[3] ?? '')
    const sources = (tokens.sources ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0)

    facts.push({
      id: tokens.id || `${fileLabel}-${index}`,
      status: (match[1] ?? '').toLowerCase() as Fact['status'],
      text,
      title: titleFromToken(tokens.title),
      sources,
      observedOn: tokens.observed,
      url,
    })
  }

  return facts
}

export function parseChangelog(markdown: string): { date: string; text: string }[] {
  const normalized = markdown.replace(/\r\n/g, '\n')
  const parts = normalized.split(/^## (\d{4}-\d{2}-\d{2})\s*$/m)
  const entries: { date: string; text: string }[] = []
  for (let i = 1; i < parts.length; i += 2) {
    const date = parts[i]
    const text = (parts[i + 1] ?? '').trim()
    if (date) entries.push({ date, text })
  }
  return entries
}
