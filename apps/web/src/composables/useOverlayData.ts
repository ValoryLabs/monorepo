import type { OverlayResponse } from '@/api/backend-openapi'
import { UserValidator } from '@/services/auth/user.validator'
import { getOverlayData } from '@/services/backend'
import { getAccountInformation, getMatchHistory, getMMRInformation } from '@/services/playerInformation'
import { type Ref, onUnmounted, ref } from 'vue'

export type OverlayData = OverlayResponse

// Valory settings and Henrik player data both turn over every minute; the
// limiter in services/index keeps the combined load inside the HenrikDev
// 30 req/min quota.
const REFRESH_INTERVAL = 60_000

export function useOverlayData(riotID: Ref<string>, apiKey: Ref<string>) {
  const overlayData = ref<OverlayData | null>(null)
  const loading = ref(false)
  const successFetchInfo = ref(false)
  let settingsTimer: number | null = null

  const stopPolling = (): void => {
    if (settingsTimer !== null) {
      clearInterval(settingsTimer)
      settingsTimer = null
    }
  }

  const applyOverlayData = (data: OverlayData): void => {
    overlayData.value = data
    riotID.value = data.riot_id || ''
    apiKey.value = data.hdev_api_key || ''
  }

  const loadOverlayData = async (id: string): Promise<void> => {
    loading.value = true
    successFetchInfo.value = false
    stopPolling()

    try {
      const data = await getOverlayData(id)

      if (!data) {
        throw new Error(`Overlay data not found for ID: ${id}`)
      }

      applyOverlayData(data)

      await validateAndFetchPlayerData()

      const { promise, resolve } = Promise.withResolvers<void>()
      setTimeout(resolve, 1000)
      await promise

      // Keep the stored settings (style, colors, Riot ID, key) in sync once
      // per minute while the browser source stays open.
      settingsTimer = window.setInterval(async () => {
        const refreshed = await getOverlayData(id)
        if (!refreshed) {
          console.warn('Failed to refresh overlay settings')
          return
        }
        const riotChanged = refreshed.riot_id !== overlayData.value?.riot_id
        const keyChanged = refreshed.hdev_api_key !== overlayData.value?.hdev_api_key
        applyOverlayData(refreshed)

        if (riotChanged || keyChanged) {
          const validationResult = await UserValidator.validate()
          if (!validationResult.success) {
            console.warn(`Settings refresh validation failed: ${validationResult.message}`)
            return
          }
          await fetchPlayerData()
        }
      }, REFRESH_INTERVAL)
    } catch (error) {
      console.error('Error loading overlay data:', error)
      overlayData.value = null
    } finally {
      loading.value = false
    }
  }

  const fetchPlayerData = async (): Promise<void> => {
    // Account first: the MMR and match history calls read the name, tag and
    // region it stores.
    const accountInfo = await getAccountInformation()
    if (!accountInfo) {
      throw new Error('Failed to fetch account information')
    }

    const [mmrInfo, matchHistory] = await Promise.all([getMMRInformation(), getMatchHistory()])
    if (!mmrInfo) {
      throw new Error('Failed to fetch MMR information')
    }
    if (!matchHistory) {
      throw new Error('Failed to fetch match history')
    }

    successFetchInfo.value = true
  }

  const validateAndFetchPlayerData = async (): Promise<void> => {
    const validationResult = await UserValidator.validate()

    if (!validationResult.success) {
      throw new Error(`Validation failed: ${validationResult.message}`)
    }

    if (!riotID.value || !apiKey.value) {
      throw new Error('Missing Riot ID or API key')
    }

    await fetchPlayerData()
  }

  onUnmounted(stopPolling)

  return {
    overlayData,
    loading,
    successFetchInfo,
    loadOverlayData,
  }
}
