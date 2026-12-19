import type {
  AccountV2Data,
  MMRV3Seasonal,
  SeasonIdShortCombo,
} from '#shared/api/henrikdev-openapi'
import type { SessionMatch } from '@/constants/valorantSession'
import { defineStore } from 'pinia'
import type { Ref } from 'vue'

interface MMRInformation {
  account: {
    name: string
    puuid: string
    tag: string
  }
  peak: {
    tier: {
      id: number
      name: string
    }
    rr: number
    season?: SeasonIdShortCombo
    ranking_schema?: string
  } | null
  current: {
    tier: {
      id: number
      name: string
    }
    rr: number
    last_change: number
    elo: number
    games_needed_for_rating?: number
    rank_protection_shields?: number
  }
  leaderboard_placement: number | null
  seasonal?: MMRV3Seasonal[]
}

export const useValorantStore = defineStore(
  'valorantStore',
  () => {
    const riotID: Ref<string> = ref<string>('')
    const apiKey: Ref<string> = ref<string>('')
    const puuid: Ref<string> = ref<string>('')
    const region: Ref<string> = ref<string>('')

    const AccountInformation: Ref<AccountV2Data> = ref({
      account_level: 0,
      card: '',
      name: '',
      platforms: [],
      puuid: '',
      region: '',
      tag: '',
      title: '',
      updated_at: '',
    })

    const MMRInformation: Ref<MMRInformation> = ref({
      account: {
        name: '',
        puuid: '',
        tag: '',
      },
      peak: {
        tier: {
          id: 0,
          name: 'Unranked',
        },
        rr: 0,
      },
      current: {
        tier: {
          id: 0,
          name: 'Unranked',
        },
        rr: 0,
        last_change: 0,
        elo: 0,
      },
      leaderboard_placement: null,
    })

    const lastMarchID: Ref<number> = ref(0)
    const winCount: Ref<number> = ref(0)
    const loseCount: Ref<number> = ref(0)
    const sessionMatches = ref<SessionMatch[]>([])
    const lastMatches: Ref<string[]> = ref(['-', '-', '-', '-', '-'])
    const seasonWinrate: Ref<number> = ref(0)
    // Session boundary for the win / lose stats: the moment this browser
    // source loaded, i.e. the stream start. Only matches that started after
    // it are counted.
    const streamStartedAt: Ref<string> = ref('')

    return {
      riotID,
      apiKey,
      puuid,
      region,

      AccountInformation,
      MMRInformation,
      lastMarchID,
      winCount,
      loseCount,
      sessionMatches,
      lastMatches,
      seasonWinrate,
      streamStartedAt,
    }
  },
  {
    persist: {
      pick: ['riotID', 'apiKey', 'puuid', 'region'],
    },
  },
)
