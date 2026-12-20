import type { SessionMatch } from '@/constants/valorantSession'

export const capsuleColorModes = [
  'static',
  'rank',
  'accent',
  'last_match',
  'session',
  'streak',
  'agent',
] as const

export type CapsuleColorMode = (typeof capsuleColorModes)[number]

export const isCapsuleColorMode = (value: string): value is CapsuleColorMode =>
  capsuleColorModes.some((mode) => mode === value)

// Deeper tones for Silver/Radiant/Unranked keep light rank crests legible.
export function rankCapsuleColor(tierId: number): string {
  if (tierId >= 27) return '#3b3322' // Radiant (warm obsidian gold)
  if (tierId >= 24) return '#a8324c' // Immortal
  if (tierId >= 21) return '#1e8c68' // Ascendant
  if (tierId >= 18) return '#9b59b6' // Diamond
  if (tierId >= 15) return '#2d8e94' // Platinum
  if (tierId >= 12) return '#c99a32' // Gold
  if (tierId >= 9) return '#7f8b96' // Silver
  if (tierId >= 6) return '#8f623d' // Bronze
  if (tierId >= 3) return '#5a5e63' // Iron
  return '#3c4149' // Unranked
}

const agentColors: Record<string, string> = {
  astra: '#7c4dff',
  breach: '#b85b35',
  brimstone: '#c96f28',
  chamber: '#c8a45d',
  clove: '#e066a6',
  cypher: '#d9c7a3',
  deadlock: '#7d8fa3',
  fade: '#4e5d78',
  gekko: '#8ed643',
  harbor: '#2b8a9c',
  iso: '#6e56cf',
  jett: '#76c7e8',
  'kay/o': '#4e7ea6',
  killjoy: '#e8c435',
  neon: '#3b82f6',
  omen: '#4f4685',
  phoenix: '#e86832',
  raze: '#e08b36',
  reyna: '#a4388e',
  sage: '#3bbfa1',
  skye: '#5da66b',
  sova: '#3d7cc9',
  tejo: '#c77d32',
  veto: '#596378',
  viper: '#2e9e5b',
  vyse: '#6b6f9e',
  waylay: '#d4b84a',
  yoru: '#3a5ad9',
}

export function agentCapsuleColor(agentName?: string | null): string | null {
  if (!agentName) return null
  return agentColors[agentName.trim().toLowerCase()] ?? null
}

function parseHexRgba(hex: string): { r: number; g: number; b: number; a: number } | null {
  const clean = hex.trim().replace(/^#/, '')
  if (clean.length === 6 || clean.length === 8) {
    const r = parseInt(clean.slice(0, 2), 16)
    const g = parseInt(clean.slice(2, 4), 16)
    const b = parseInt(clean.slice(4, 6), 16)
    const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1
    if ([r, g, b, a].some((n) => Number.isNaN(n))) return null
    return { r, g, b, a }
  }
  return null
}

function linearize(channel: number): number {
  const c = channel / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function capsuleTextPalette(bgHex: string): {
  text: string
  muted: string
  needsIconShadow: boolean
} {
  const rgba = parseHexRgba(bgHex)
  if (!rgba || rgba.a < 0.45) {
    return { text: '#f5f6f8', muted: 'rgba(245, 246, 248, 0.72)', needsIconShadow: false }
  }
  const lum = 0.2126 * linearize(rgba.r) + 0.7152 * linearize(rgba.g) + 0.0722 * linearize(rgba.b)
  if (lum > 0.48) {
    return {
      text: '#121215',
      muted: 'rgba(18, 18, 21, 0.62)',
      needsIconShadow: lum > 0.68,
    }
  }
  return { text: '#f5f6f8', muted: 'rgba(245, 246, 248, 0.72)', needsIconShadow: false }
}

function currentStreak(
  games: SessionMatch[],
  lastMatches: string[],
): { result: 'Win' | 'Lose' | null; count: number } {
  const results: Array<'Win' | 'Lose'> = games.length
    ? games
        .filter((g) => g.result === 'Win' || g.result === 'Lose')
        .map((g) => g.result as 'Win' | 'Lose')
    : lastMatches.filter((r): r is 'Win' | 'Lose' => r === 'Win' || r === 'Lose')

  const first = results[0]
  if (!first) return { result: null, count: 0 }
  let count = 0
  for (const r of results) {
    if (r !== first) break
    count++
  }
  return { result: first, count }
}

export interface ResolveCapsuleColorInput {
  mode: string
  staticColor: string
  tierId: number
  progressColor: string
  winColor: string
  loseColor: string
  ptsDelta: number
  netSessionRR: number
  win: number
  lose: number
  games: SessionMatch[]
  lastMatches: string[]
  latestResult?: SessionMatch['result'] | null
  latestAgent?: string | null
}

export function resolveCapsuleColor(input: ResolveCapsuleColorInput): string {
  const fallback = input.staticColor || '#f4f4f6'
  switch (input.mode) {
    case 'rank':
      return rankCapsuleColor(input.tierId)
    case 'accent':
      return input.progressColor
    case 'last_match':
      if (input.ptsDelta > 0) return input.winColor
      if (input.ptsDelta < 0) return input.loseColor
      if (input.latestResult === 'Win') return input.winColor
      if (input.latestResult === 'Lose') return input.loseColor
      return fallback
    case 'session':
      if (input.netSessionRR > 0) return input.winColor
      if (input.netSessionRR < 0) return input.loseColor
      if (input.win > input.lose) return input.winColor
      if (input.lose > input.win) return input.loseColor
      return fallback
    case 'streak': {
      const s = currentStreak(input.games, input.lastMatches)
      if (s.count >= 2) return s.result === 'Win' ? input.winColor : input.loseColor
      return fallback
    }
    case 'agent':
      return agentCapsuleColor(input.latestAgent) ?? fallback
    default:
      return fallback
  }
}
