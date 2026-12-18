import { getAccountInformation, getMatchHistory, getMMRInformation } from '@/services/playerInformation'
import { onUnmounted } from 'vue'

// Henrik player data (account payload + MMR) turns over once per minute; the
// rolling limiter in services/index keeps this inside the HenrikDev 30
// req/min quota.
const PLAYER_UPDATE_INTERVAL = 60_000

export function usePlayerDataUpdater() {
  let playerInterval: number | null = null

  const updatePlayerInfo = async (): Promise<void> => {
    try {
      // Account first: the MMR and match history calls read the name, tag
      // and region it stores.
      const accountInfo = await getAccountInformation()
      if (!accountInfo) {
        console.warn('Failed to fetch account information during update')
        return
      }

      const [mmrInfo, matchHistory] = await Promise.all([getMMRInformation(), getMatchHistory()])
      if (!mmrInfo || !matchHistory) {
        console.warn('Failed to fetch player information during update')
      }
    } catch (error) {
      console.error('Error updating player information:', error)
    }
  }

  const startPlayerDataUpdates = (): void => {
    if (playerInterval !== null) return

    playerInterval = window.setInterval(updatePlayerInfo, PLAYER_UPDATE_INTERVAL)
  }

  const stopPlayerDataUpdates = (): void => {
    if (playerInterval !== null) {
      clearInterval(playerInterval)
      playerInterval = null
    }
  }

  onUnmounted(() => {
    stopPlayerDataUpdates()
  })

  return {
    startPlayerDataUpdates,
    stopPlayerDataUpdates,
  }
}
