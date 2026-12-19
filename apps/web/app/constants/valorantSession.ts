export const sessionStyles = [
  'session',
  'history',
  'form',
  'last_match',
  'ticker',
  'rank_goal',
  'alerts',
] as const
export type SessionStyle = (typeof sessionStyles)[number]
export const isSessionStyle = (style: string): style is SessionStyle =>
  sessionStyles.some((id) => id === style)

export const tickerFields = [
  { bit: 1, label: 'Rank' },
  { bit: 2, label: 'W / L' },
  { bit: 4, label: 'K/D' },
  { bit: 8, label: 'Performance' },
  { bit: 16, label: 'HS%' },
]
export const tiers = [
  'Iron',
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
  'Ascendant',
  'Immortal',
]
  .flatMap((name) => [1, 2, 3].map((n) => name + ' ' + n))
  .concat('Radiant')

export interface SessionMatch {
  id: string
  map: string
  agent: string
  agentId: string
  result: 'Win' | 'Lose' | 'Draw'
  won: number
  lost: number
  kills: number
  deaths: number
  assists: number
  headshots: number
  hits: number
  performance?: number | null
  rr?: number
  promoted?: boolean
  distinction?: boolean
}

export const demoMatches: SessionMatch[] = [
  {
    id: '1',
    map: 'Lotus',
    agent: 'Omen',
    agentId: '8e253930-4c05-31dd-1b6c-968525494517',
    result: 'Win',
    won: 13,
    lost: 8,
    kills: 21,
    deaths: 14,
    assists: 8,
    headshots: 18,
    hits: 60,
    performance: 388,
    rr: 24,
  },
  {
    id: '2',
    map: 'Haven',
    agent: 'Jett',
    agentId: 'add6443a-41bd-e414-f6ad-e58d267f4e95',
    result: 'Win',
    won: 13,
    lost: 9,
    kills: 16,
    deaths: 16,
    assists: 5,
    headshots: 12,
    hits: 50,
    performance: 350,
    rr: 16,
  },
  {
    id: '3',
    map: 'Bind',
    agent: 'Sova',
    agentId: '320b2a48-4d9b-a075-30f1-1f93a9b638fa',
    result: 'Lose',
    won: 9,
    lost: 13,
    kills: 15,
    deaths: 18,
    assists: 3,
    headshots: 11,
    hits: 44,
    performance: 243,
    rr: -16,
  },
  {
    id: '4',
    map: 'Ascent',
    agent: 'Reyna',
    agentId: 'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc',
    result: 'Win',
    won: 13,
    lost: 5,
    kills: 23,
    deaths: 12,
    assists: 1,
    headshots: 15,
    hits: 52,
    performance: 435,
    rr: 24,
  },
]
