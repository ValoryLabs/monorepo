import type { OverlayResponse } from '@/api/backend-openapi'
import { UserValidator } from '@/services/auth/user.validator'
import { getOverlayData } from '@/services/backend'
import { getAccountInformation, getMMRInformation } from '@/services/playerInformation'
import { type Ref, ref } from 'vue'

export type OverlayData = OverlayResponse

export function useOverlayData(riotID: Ref<string>, apiKey: Ref<string>) {
  const overlayData = ref<OverlayData | null>(null)
  const loading = ref(false)
  const successFetchInfo = ref(false)

  const loadOverlayData = async (id: string): Promise<void> => {
    loading.value = true
    successFetchInfo.value = false

    try {
      const data = await getOverlayData(id)

      if (!data) {
        throw new Error(`Overlay data not found for ID: ${id}`)
      }

      overlayData.value = data
      riotID.value = data.riot_id || ''
      apiKey.value = data.hdev_api_key || ''

      await validateAndFetchPlayerData()

      await new Promise((resolve) => setTimeout(resolve, 1000))
    } catch (error) {
      console.error('Error loading overlay data:', error)
      overlayData.value = null
    } finally {
      loading.value = false
    }
  }

  const validateAndFetchPlayerData = async (): Promise<void> => {
    const validationResult = await UserValidator.validate()

    if (!validationResult.success) {
      throw new Error(`Validation failed: ${validationResult.message}`)
    }

    if (!riotID.value || !apiKey.value) {
      throw new Error('Missing Riot ID or API key')
    }

    const [accountInfo, mmrInfo] = await Promise.all([getAccountInformation(), getMMRInformation()])

    if (!accountInfo) {
      throw new Error('Failed to fetch account information')
    }

    if (!mmrInfo) {
      throw new Error('Failed to fetch MMR information')
    }

    successFetchInfo.value = true
  }

  return {
    overlayData,
    loading,
    successFetchInfo,
    loadOverlayData,
  }
}
