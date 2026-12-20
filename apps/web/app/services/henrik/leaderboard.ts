import type {
  LeaderboardV3Response,
  PremierSearchResponse,
  PremierTeamV1Response,
} from '#shared/api/henrikdev-openapi'
import { apiClient } from './client'

const CACHE_KEY = 'valory:random-players-pool:v1'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const MAX_POOL_SIZE = 120

// Premier divisions span the full competitive ladder:
// Open (1–5) ≈ Iron–Gold, Intermediate/Advanced (6–14) ≈ Gold–Ascendant,
// Elite/Contender (15–21) ≈ Ascendant–Radiant.
const DIVISION_BRACKETS: ReadonlyArray<readonly number[]> = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19, 20, 21],
]

interface CachedPool {
  updatedAt: number
  players: string[]
}

let memoryPool: string[] = []
let poolUpdatedAt = 0
let cacheHydrated = false
let inFlightRefresh: Promise<void> | null = null

const pickRandom = <T>(items: readonly T[]): T | undefined =>
  items.length ? items[Math.floor(Math.random() * items.length)] : undefined

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

const hydratePool = (): void => {
  if (cacheHydrated || typeof localStorage === 'undefined') return
  cacheHydrated = true
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<CachedPool>
    if (Array.isArray(parsed.players)) {
      memoryPool = parsed.players.filter(
        (id): id is string => typeof id === 'string' && id.includes('#'),
      )
      poolUpdatedAt = typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0
    }
  } catch {
    // Ignore malformed local cache
  }
}

const persistPool = (players: string[]): void => {
  memoryPool = players
  poolUpdatedAt = Date.now()
  if (typeof localStorage === 'undefined') return
  try {
    const payload: CachedPool = { updatedAt: poolUpdatedAt, players }
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota errors
  }
}

const fetchDivisionPlayers = async (division: number): Promise<string[]> => {
  const { data: search } = await apiClient.get<PremierSearchResponse>('/v1/premier/search', {
    params: { division },
  })
  const teams = Array.isArray(search?.data) ? search.data : []
  const team = pickRandom(teams)
  if (!team?.id) return []

  const { data: detail } = await apiClient.get<PremierTeamV1Response>(`/v1/premier/${team.id}`)
  const members = Array.isArray(detail?.data?.member) ? detail.data.member : []
  return members
    .filter((m) => typeof m.name === 'string' && m.name.trim() && typeof m.tag === 'string' && m.tag.trim())
    .map((m) => `${m.name!.trim()}#${m.tag!.trim()}`)
}

const fetchLeaderboardFallback = async (): Promise<string[]> => {
  const { data } = await apiClient.get<LeaderboardV3Response>('/v3/leaderboard/eu/pc', {
    params: { size: 50 },
  })
  const players = Array.isArray(data?.data?.players) ? data.data.players : []
  return shuffle(
    players
      .filter(
        (p) =>
          !p.is_anonymized &&
          !p.is_banned &&
          typeof p.name === 'string' &&
          p.name.trim() &&
          typeof p.tag === 'string' &&
          p.tag.trim(),
      )
      .map((p) => `${p.name.trim()}#${p.tag.trim()}`),
  ).slice(0, 15)
}

export const warmRandomPlayerPool = async (force = false): Promise<void> => {
  hydratePool()
  const isFresh = memoryPool.length >= 10 && Date.now() - poolUpdatedAt < CACHE_TTL_MS
  if (!force && isFresh) return
  if (inFlightRefresh) return inFlightRefresh

  inFlightRefresh = (async () => {
    try {
      // Sample one division per rank bracket (3 × 2 requests) to cover Iron–Radiant
      // while staying well inside HenrikDev's 25 req/min client budget.
      const divisions = DIVISION_BRACKETS.map((bracket) => pickRandom(bracket)!).filter(Boolean)
      const results = await Promise.allSettled(divisions.map((div) => fetchDivisionPlayers(div)))
      const fetched: string[] = []
      for (const result of results) {
        if (result.status === 'fulfilled') fetched.push(...result.value)
      }

      if (fetched.length < 5) {
        try {
          fetched.push(...(await fetchLeaderboardFallback()))
        } catch {
          // Keep whatever players we already have
        }
      }

      if (fetched.length > 0) {
        const merged = Array.from(new Set([...fetched, ...memoryPool]))
        persistPool(shuffle(merged).slice(0, MAX_POOL_SIZE))
      }
    } finally {
      inFlightRefresh = null
    }
  })()

  return inFlightRefresh
}

const pickFromPool = (current?: string): string | null => {
  if (!memoryPool.length) return null
  const normalizedCurrent = current?.trim().toLowerCase()
  const candidates =
    memoryPool.length > 1 && normalizedCurrent
      ? memoryPool.filter((id) => id.toLowerCase() !== normalizedCurrent)
      : memoryPool
  return pickRandom(candidates) ?? null
}

/**
 * Picks a random Riot ID instantaneously from the cached multi-rank pool.
 * Only awaits the network on a completely cold cache.
 */
export const getRandomPlayerName = async (
  current?: string,
  defaultName = 'MAGICX#1337',
): Promise<string> => {
  hydratePool()

  const instant = pickFromPool(current)
  if (instant) {
    void warmRandomPlayerPool()
    return instant
  }

  try {
    await warmRandomPlayerPool(true)
    return pickFromPool(current) ?? defaultName
  } catch (error) {
    console.error('Error getting random player name:', error)
    return defaultName
  }
}
