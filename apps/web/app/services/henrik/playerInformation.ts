import type {
  AccountV2Data,
  AccountV2Response,
  MatchesV4HistoryResponse,
  MMRHistoryV2Response,
  MMRV3Data,
  MMRV3Response,
} from '#shared/api/henrikdev-openapi'
import type { SessionMatch } from '@/constants/valorantSession'
import { useValorantStore } from '@/stores'
import { apiClient } from './client'

export const getAccountInformation = async (): Promise<boolean> => {
  const valorantStore = useValorantStore()

  try {
    if (!valorantStore.puuid) {
      throw new Error('PUUID is not set')
    }

    const response = await apiClient.get<AccountV2Response>(
      `/v2/by-puuid/account/${valorantStore.puuid}`,
    )

    if (response.data.status === 200) {
      if (!response.data.data) {
        throw new Error('Response data is empty')
      }

      const accountData: AccountV2Data = response.data.data

      const accountInfo = {
        account_level: accountData.account_level,
        card: accountData.card,
        name: accountData.name,
        platforms: accountData.platforms,
        puuid: accountData.puuid,
        region: accountData.region,
        tag: accountData.tag,
        title: accountData.title,
        updated_at: accountData.updated_at,
      }

      valorantStore.AccountInformation = accountInfo
      return true
    } else {
      throw new Error(`Invalid response status: ${response.data.status}`)
    }
  } catch (error) {
    console.error('Error fetching account information:', error)
    return false
  }
}

export const getMMRInformation = async (): Promise<boolean> => {
  const valorantStore = useValorantStore()

  try {
    if (!valorantStore.puuid || !valorantStore.region) {
      throw new Error('PUUID or region is not set')
    }

    const response = await apiClient.get<MMRV3Response>(
      `/v3/by-puuid/mmr/${valorantStore.region}/pc/${valorantStore.puuid}`,
    )

    if (response.data.status === 200) {
      if (!response.data.data) {
        throw new Error('Response data is empty')
      }

      const mmrData: MMRV3Data = response.data.data

      const mmrInformation = {
        account: {
          name: mmrData.account.name,
          puuid: mmrData.account.puuid,
          tag: mmrData.account.tag,
        },
        peak: mmrData.peak
          ? {
              tier: {
                id: mmrData.peak.tier.id,
                name: mmrData.peak.tier.name,
              },
              rr: mmrData.peak.rr,
              season: mmrData.peak.season,
              ranking_schema: mmrData.peak.ranking_schema,
            }
          : null,
        current: {
          tier: {
            id: mmrData.current.tier.id,
            name: mmrData.current.tier.name,
          },
          rr: mmrData.current.rr,
          last_change: mmrData.current.last_change,
          elo: mmrData.current.elo,
          games_needed_for_rating: mmrData.current.games_needed_for_rating,
          rank_protection_shields: mmrData.current.rank_protection_shields,
        },
        leaderboard_placement: mmrData.current.leaderboard_placement?.rank || null,
        seasonal: mmrData.seasonal,
      }

      valorantStore.MMRInformation = mmrInformation
      return true
    } else {
      throw new Error(`Invalid response status: ${response.data.status}`)
    }
  } catch (error) {
    console.error('Error fetching MMR information:', error)
    return false
  }
}

// MATCH_HISTORY_WINDOW is how many recent competitive matches one fetch
// covers; the session filter below then keeps only the matches that started
// after the stream began. 50 is the largest page HenrikDev's v4 history
// endpoint returns.
const MATCH_HISTORY_WINDOW = 50

const LAST_MATCH_SLOTS = 5

export const getMatchHistory = async (options?: { preview?: boolean }): Promise<boolean> => {
  const valorantStore = useValorantStore()
  const account = valorantStore.AccountInformation

  try {
    if (!account || !account.region || !account.name || !account.tag) {
      throw new Error('Account information is not loaded')
    }

    const response = await apiClient.get<MatchesV4HistoryResponse>(
      `/v4/matches/${account.region}/pc/${encodeURIComponent(account.name)}/${encodeURIComponent(account.tag)}`,
      {
        params: {
          mode: 'competitive',
          size: MATCH_HISTORY_WINDOW,
        },
      },
    )

    if (response.data.status !== 200 || !response.data.data) {
      throw new Error(`Invalid response status: ${response.data.status}`)
    }

    const puuid = valorantStore.puuid
    if (!puuid) {
      throw new Error('PUUID is not set')
    }

    // In the live OBS overlay, count from the moment the browser source loaded.
    // In the configurator preview, show the player's recent completed matches
    // instead of filtering everything out into an empty session.
    const isPreview = options?.preview === true
    const sessionStart = isPreview
      ? null
      : valorantStore.streamStartedAt || (valorantStore.streamStartedAt = new Date().toISOString())

    const games: SessionMatch[] = []
    let winCount = 0
    let loseCount = 0

    const recent = response.data.data
      .filter(
        ({ metadata }) =>
          metadata.is_completed &&
          (sessionStart == null || Date.parse(metadata.started_at) >= Date.parse(sessionStart)),
      )
      .sort((a, b) => Date.parse(b.metadata.started_at) - Date.parse(a.metadata.started_at))
      .slice(0, isPreview ? 10 : undefined)
    for (const match of recent) {
      const player = match.players.find((entry) => entry.puuid === puuid)
      if (!player) continue
      const team = match.teams.find((entry) => entry.team_id === player.team_id)
      if (!team) continue

      const { won, lost } = team.rounds
      const { kills, deaths, assists, headshots, bodyshots, legshots } = player.stats
      const result = team.won ? 'Win' : won === lost ? 'Draw' : 'Lose'
      if (result === 'Win') winCount++
      if (result === 'Lose') loseCount++
      games.push({
        id: match.metadata.match_id,
        map: match.metadata.map.name,
        agent: player.agent.name,
        agentId: player.agent.id,
        kills,
        deaths,
        assists,
        headshots,
        hits: headshots + bodyshots + legshots,
        won,
        lost,
        result,
        performance: player.performance?.score,
        distinction: player.performance?.ratings?.grade === 'distinction',
      })
    }

    // Rating history can lag behind the match feed. Retain known deltas and
    // retry missing matches without blocking the rest of the session stats.
    const known = new Map(valorantStore.sessionMatches.map((game) => [game.id, game]))
    for (const game of games) {
      const previous = known.get(game.id)
      game.rr = previous?.rr
      game.promoted = previous?.promoted
    }
    if (games.some((game) => game.rr == null)) {
      try {
        const { data } = await apiClient.get<MMRHistoryV2Response>(
          `/v2/by-puuid/mmr-history/${account.region}/pc/${puuid}`,
        )
        for (const entry of data.data.history) {
          const game = games.find((item) => item.id === entry.match_id)
          if (!game) continue
          game.rr = entry.last_change
          game.promoted = !!entry.tier_before_update && entry.tier.id > entry.tier_before_update.id
        }
      } catch {
        console.warn('Rating history unavailable')
      }
    }
    if (puuid !== valorantStore.puuid) return false
    valorantStore.sessionMatches = games
    const results = games.map((game) => (game.result === 'Draw' ? '-' : game.result))
    valorantStore.winCount = winCount
    valorantStore.loseCount = loseCount

    // The overlay slots always render LAST_MATCH_SLOTS entries; missing
    // matches stay as dashes.
    const shown = results.slice(0, LAST_MATCH_SLOTS)
    valorantStore.lastMatches = [
      ...shown,
      ...Array<string>(Math.max(0, LAST_MATCH_SLOTS - shown.length)).fill('-'),
    ]

    const total = winCount + loseCount
    valorantStore.seasonWinrate = total > 0 ? Math.round((winCount / total) * 100) : 0

    return true
  } catch (error) {
    console.error('Error fetching match history:', error)
    return false
  }
}
