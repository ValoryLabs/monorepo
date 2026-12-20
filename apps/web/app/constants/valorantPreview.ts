import type { MMRV3Seasonal } from '#shared/api/henrikdev-openapi'
import type { SessionMatch } from '@/constants/valorantSession'

export const PREVIEW_MAPS = [
  'Abyss',
  'Ascent',
  'Bind',
  'Breeze',
  'Corrode',
  'Fracture',
  'Haven',
  'Icebox',
  'Lotus',
  'Pearl',
  'Split',
  'Sunset',
].map((name) => ({ name, id: name.toLowerCase() }))

export const PREVIEW_SPECIAL_BACKGROUNDS = [
  { id: 'none', swatch: 'dots' },
  { id: 'checker', swatch: 'checker' },
  { id: 'dark', swatch: 'dark' },
  { id: 'light', swatch: 'light' },
  { id: 'chroma', swatch: 'chroma' },
  { id: 'custom', swatch: 'custom' },
] as const

export type PreviewSpecialBackgroundId = (typeof PREVIEW_SPECIAL_BACKGROUNDS)[number]['id']

export const PREVIEW_QUICK_CYCLE = ['abyss', 'checker', 'dark', 'light', 'chroma', 'none'] as const

export const PREVIEW_ZOOM_OPTIONS: ReadonlyArray<'fit' | number> = [
  'fit',
  0.5,
  0.75,
  1,
  1.25,
  1.5,
]

export const PREVIEW_SCENARIOS = [
  'live',
  'win',
  'lose',
  'draw',
  'win_streak',
  'lose_streak',
  'empty',
  'long_id',
] as const

export type PreviewScenario = (typeof PREVIEW_SCENARIOS)[number]

export type PreviewAlignTarget =
  | 'center'
  | 'top_left'
  | 'top_right'
  | 'bottom_left'
  | 'bottom_right'

export interface PreviewRankOption {
  id: number
  name: string
}

export const PREVIEW_RANKS: readonly PreviewRankOption[] = [
  { id: 0, name: 'Unranked' },
  { id: 3, name: 'Iron 1' },
  { id: 6, name: 'Bronze 1' },
  { id: 9, name: 'Silver 2' },
  { id: 12, name: 'Gold 3' },
  { id: 15, name: 'Platinum 2' },
  { id: 18, name: 'Diamond 2' },
  { id: 21, name: 'Ascendant 3' },
  { id: 24, name: 'Immortal 2' },
  { id: 27, name: 'Radiant' },
]

export interface PreviewAgentOption {
  name: string
  id: string
}

export const PREVIEW_AGENTS: readonly PreviewAgentOption[] = [
  { name: 'Jett', id: 'add6443a-41bd-e414-f6ad-e58d267f4e95' },
  { name: 'Reyna', id: 'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc' },
  { name: 'Omen', id: '8e253930-4c05-31dd-1b6c-968525494517' },
  { name: 'Sova', id: '320b2a48-4d9b-a075-30f1-1f93a9b638fa' },
  { name: 'Clove', id: '1dbf2edd-4729-0984-3115-daa5eed44993' },
  { name: 'Sage', id: '569fdd95-4d10-43ab-ca70-79becc718b46' },
  { name: 'Viper', id: '707eab51-4836-f488-046a-cda6bf494859' },
  { name: 'Killjoy', id: '1e58de9c-4950-5125-93e9-a0aee9f98746' },
  { name: 'Chamber', id: '22697a3d-45bf-8dd7-4fec-84a9e28c69d7' },
  { name: 'Neon', id: 'bb2a4828-46eb-8cd1-e765-15848195d751' },
  { name: 'Iso', id: '0e38b510-41a8-5780-5e8f-568b2a4f2d6c' },
  { name: 'Cypher', id: '117ed9e3-49f3-6512-3ccf-0cada7e3823b' },
]

export function getPreviewSurfaceClass(previewImage: string | null): string {
  switch (previewImage) {
    case 'none':
    case null:
      return 'bg-[#040404] bg-[radial-gradient(#1d1d20_1.5px,transparent_1.5px)] bg-[size:22px_22px]'
    case 'checker':
      return 'preview-checkerboard'
    case 'dark':
      return 'bg-[#0b0c0f]'
    case 'light':
      return 'bg-[#e5e7eb]'
    case 'chroma':
      return 'bg-[#00b140]'
    case 'custom':
      return 'bg-[#0b0c0f] bg-cover bg-center'
    default:
      return 'bg-[#0b0c0f] bg-cover bg-center'
  }
}

export function getPreviewSurfaceStyle(
  previewImage: string | null,
  customPreviewUrl: string | null,
): Record<string, string> {
  if (previewImage === 'custom') {
    return customPreviewUrl ? { backgroundImage: `url(${customPreviewUrl})` } : {}
  }
  if (!previewImage || PREVIEW_SPECIAL_BACKGROUNDS.some((b) => b.id === previewImage)) {
    return {}
  }
  return { backgroundImage: `url(/previews/${previewImage}.webp)` }
}

export function getPreviewSwatchStyle(
  id: string,
  customPreviewUrl: string | null,
): Record<string, string> {
  switch (id) {
    case 'none':
      return {
        backgroundColor: '#040404',
        backgroundImage: 'radial-gradient(#2c2c32 1.25px, transparent 1.25px)',
        backgroundSize: '8px 8px',
      }
    case 'checker':
      return {
        backgroundColor: '#1f2024',
        backgroundImage:
          'linear-gradient(45deg, #2f3138 25%, transparent 25%), linear-gradient(-45deg, #2f3138 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2f3138 75%), linear-gradient(-45deg, transparent 75%, #2f3138 75%)',
        backgroundSize: '12px 12px',
        backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
      }
    case 'dark':
      return { backgroundColor: '#0b0c0f' }
    case 'light':
      return { backgroundColor: '#e5e7eb' }
    case 'chroma':
      return { backgroundColor: '#00b140' }
    case 'custom':
      return customPreviewUrl
        ? {
            backgroundImage: `url(${customPreviewUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }
        : { backgroundColor: '#18181b' }
    default:
      return {}
  }
}

export interface PreviewMockPayload {
  riotId: string
  level: number
  rankIcon: number
  rank: string
  elo: number
  rr: number
  ptsDelta: number
  peakId: number
  peakName: string
  peakRR: number
  leaderboardPlace: number | null
  win: number
  lose: number
  seasonWinRate: number
  lastMatches: string[]
  matches: SessionMatch[]
  seasonal: MMRV3Seasonal[]
}

const makeMatch = (
  id: string,
  map: string,
  agent: PreviewAgentOption,
  result: SessionMatch['result'],
  won: number,
  lost: number,
  kills: number,
  deaths: number,
  rr: number,
  performance: number,
): SessionMatch => ({
  id,
  map,
  agent: agent.name,
  agentId: agent.id,
  result,
  won,
  lost,
  kills,
  deaths,
  assists: Math.max(2, Math.round(kills / 3)),
  headshots: Math.round(kills * 0.8),
  hits: Math.round(kills * 2.5),
  performance,
  rr,
})

const defaultSeasonal: MMRV3Seasonal[] = [
  {
    act_rank: { id: 21, name: 'Ascendant 3' },
    act_wins: [
      { id: 21, name: 'Ascendant 3' },
      { id: 21, name: 'Ascendant 3' },
      { id: 20, name: 'Ascendant 2' },
      { id: 20, name: 'Ascendant 2' },
      { id: 20, name: 'Ascendant 2' },
      { id: 19, name: 'Ascendant 1' },
      { id: 18, name: 'Diamond 3' },
      { id: 18, name: 'Diamond 3' },
      { id: 17, name: 'Diamond 2' },
    ],
    end_rr: 68,
    end_tier: { id: 21, name: 'Ascendant 3' },
    games: 44,
    games_needed_for_rating: 0,
    ranking_schema: 'standard',
    season: { id: 'e9a3', short: 'e9a3' },
    wins: 24,
    wins_with_placements: 24,
  },
]

export function buildPreviewScenarioData(
  scenario: Exclude<PreviewScenario, 'live'>,
  rankOverride: number | null,
  agentOverride: string | null,
): PreviewMockPayload {
  const rank =
    PREVIEW_RANKS.find((r) => r.id === rankOverride) ??
    PREVIEW_RANKS.find((r) => r.id === 18)!
  const leadAgent =
    PREVIEW_AGENTS.find((a) => a.name.toLowerCase() === agentOverride?.toLowerCase()) ??
    PREVIEW_AGENTS[0]!
  const altA = PREVIEW_AGENTS.find((a) => a.name === 'Omen') ?? PREVIEW_AGENTS[2]!
  const altB = PREVIEW_AGENTS.find((a) => a.name === 'Sova') ?? PREVIEW_AGENTS[3]!
  const altC = PREVIEW_AGENTS.find((a) => a.name === 'Clove') ?? PREVIEW_AGENTS[4]!

  const peak =
    rank.id >= 24
      ? { id: 27, name: 'Radiant', rr: 412 }
      : { id: Math.min(27, rank.id + 3), name: PREVIEW_RANKS.find((r) => r.id === Math.min(27, rank.id + 3))?.name ?? 'Ascendant 3', rr: 84 }

  const base: PreviewMockPayload = {
    riotId: scenario === 'long_id' ? 'VeryLongNickname#EUW1' : 'VALORY#EUW',
    level: 284,
    rankIcon: rank.id,
    rank: rank.name,
    elo: rank.id >= 24 ? 2100 + 240 : Math.max(0, (rank.id - 3) * 100 + 68),
    rr: rank.id === 0 ? 0 : rank.id >= 24 ? 240 : 68,
    ptsDelta: 24,
    peakId: peak.id,
    peakName: peak.name,
    peakRR: peak.rr,
    leaderboardPlace: rank.id >= 24 ? 312 : null,
    win: 3,
    lose: 1,
    seasonWinRate: 58,
    lastMatches: ['Win', 'Win', 'Lose', 'Win', 'Win'],
    matches: [
      makeMatch('p-1', 'Lotus', leadAgent, 'Win', 13, 8, 22, 13, 24, 392),
      makeMatch('p-2', 'Haven', altA, 'Win', 13, 9, 17, 15, 19, 344),
      makeMatch('p-3', 'Bind', altB, 'Lose', 9, 13, 14, 18, -16, 238),
      makeMatch('p-4', 'Ascent', altC, 'Win', 13, 5, 24, 11, 26, 442),
    ],
    seasonal: defaultSeasonal,
  }

  switch (scenario) {
    case 'lose':
      return {
        ...base,
        rr: rank.id === 0 ? 0 : 42,
        ptsDelta: -18,
        win: 1,
        lose: 3,
        seasonWinRate: 44,
        lastMatches: ['Lose', 'Win', 'Lose', 'Lose', '-'],
        matches: [
          makeMatch('p-1', 'Split', leadAgent, 'Lose', 8, 13, 13, 18, -18, 212),
          makeMatch('p-2', 'Abyss', altA, 'Win', 13, 10, 18, 14, 19, 318),
          makeMatch('p-3', 'Icebox', altB, 'Lose', 7, 13, 11, 17, -21, 194),
          makeMatch('p-4', 'Pearl', altC, 'Lose', 11, 13, 17, 16, -15, 268),
        ],
      }
    case 'draw':
      return {
        ...base,
        rr: rank.id === 0 ? 0 : 54,
        ptsDelta: 0,
        win: 1,
        lose: 1,
        seasonWinRate: 50,
        lastMatches: ['Draw', 'Win', 'Lose', '-', '-'],
        matches: [
          makeMatch('p-1', 'Haven', leadAgent, 'Draw', 15, 15, 21, 19, 0, 305),
          makeMatch('p-2', 'Lotus', altA, 'Win', 13, 7, 19, 12, 22, 360),
          makeMatch('p-3', 'Bind', altB, 'Lose', 9, 13, 15, 17, -17, 250),
        ],
      }
    case 'win_streak':
      return {
        ...base,
        rr: rank.id === 0 ? 0 : 89,
        ptsDelta: 27,
        win: 4,
        lose: 0,
        seasonWinRate: 67,
        lastMatches: ['Win', 'Win', 'Win', 'Win', 'Win'],
        matches: [
          makeMatch('p-1', 'Ascent', leadAgent, 'Win', 13, 6, 25, 11, 27, 456),
          makeMatch('p-2', 'Sunset', altC, 'Win', 13, 9, 20, 14, 22, 374),
          makeMatch('p-3', 'Lotus', altA, 'Win', 13, 8, 19, 13, 21, 355),
          makeMatch('p-4', 'Bind', altB, 'Win', 13, 10, 18, 14, 20, 338),
        ],
      }
    case 'lose_streak':
      return {
        ...base,
        rr: rank.id === 0 ? 0 : 12,
        ptsDelta: -23,
        win: 0,
        lose: 4,
        seasonWinRate: 36,
        lastMatches: ['Lose', 'Lose', 'Lose', 'Lose', 'Lose'],
        matches: [
          makeMatch('p-1', 'Fracture', leadAgent, 'Lose', 5, 13, 9, 17, -23, 168),
          makeMatch('p-2', 'Breeze', altB, 'Lose', 8, 13, 12, 18, -21, 198),
          makeMatch('p-3', 'Abyss', altA, 'Lose', 9, 13, 13, 17, -19, 215),
          makeMatch('p-4', 'Split', altC, 'Lose', 7, 13, 11, 16, -20, 185),
        ],
      }
    case 'empty':
      return {
        ...base,
        ptsDelta: 0,
        win: 0,
        lose: 0,
        seasonWinRate: 0,
        lastMatches: ['-', '-', '-', '-', '-'],
        matches: [],
      }
    case 'long_id':
    case 'win':
    default:
      return base
  }
}
