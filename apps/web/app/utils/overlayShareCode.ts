import { valorantOverlayDefaults } from '../constants/valorantOverlayDefaults'

export type OverlayStyleSnapshot = typeof valorantOverlayDefaults

const SHARE_PREFIX = 'valory:'
const SNAPSHOT_KEYS = Object.keys(valorantOverlayDefaults) as Array<keyof OverlayStyleSnapshot>

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=')
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function encodeOverlayStyleCode(snapshot: Partial<OverlayStyleSnapshot>): string {
  const payload: Record<string, unknown> = {}
  for (const key of SNAPSHOT_KEYS) {
    if (key in snapshot) {
      payload[key] = snapshot[key]
    }
  }
  return `${SHARE_PREFIX}${toBase64Url(JSON.stringify(payload))}`
}

export function decodeOverlayStyleCode(raw: string): Partial<OverlayStyleSnapshot> | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  let encoded = trimmed
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed)
      const param = url.searchParams.get('style')
      if (!param) return null
      encoded = param
    }
  } catch {
    return null
  }

  if (encoded.startsWith(SHARE_PREFIX)) {
    encoded = encoded.slice(SHARE_PREFIX.length)
  }

  try {
    const parsed = JSON.parse(fromBase64Url(encoded))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null

    const result: Record<string, unknown> = {}
    for (const key of SNAPSHOT_KEYS) {
      if (!(key in parsed)) continue
      const val = parsed[key]
      const expectedType = typeof valorantOverlayDefaults[key]
      if (typeof val === expectedType) {
        result[key] = val
      }
    }

    return Object.keys(result).length > 0 ? (result as Partial<OverlayStyleSnapshot>) : null
  } catch {
    return null
  }
}
