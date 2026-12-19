import { updateUserData } from '@/services/backend'
import { apiClient } from '@/services/henrik/client'
import { useValorantStore } from '@/stores'
import type { AxiosError } from 'axios'
import { storeToRefs } from 'pinia'

interface ValidationResult {
  success: boolean
  message: string
}

interface ApiErrorDetail {
  message: string
  code: number
  details: string
}

interface RiotAccountData {
  puuid: string
  region: string
  account_level: number
  name: string
  tag: string
  card: string
  title: string
  platforms: string[]
  updated_at: string
}

interface RiotAccountResponse {
  status: number
  data?: RiotAccountData
  errors?: ApiErrorDetail[]
}

const PATTERNS = {
  riotId: /^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+)*#[\p{L}\p{N}]{3,5}$/u,
  apiKey: /^HDEV-[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i,
}

const ERROR_MESSAGES = {
  401: 'toasts.dataVerifying.invalidApiKey',
  404: 'toasts.dataVerifying.userNotFound',
  429: 'toasts.dataVerifying.rateLimit',
  default: 'toasts.dataVerifying.networkError',
}

export function useUserValidator() {
  const backendUrl = useBackendUrl()
  const { riotID, apiKey, puuid, region } = storeToRefs(useValorantStore())

  async function validate(): Promise<ValidationResult> {
    try {
      if (!PATTERNS.apiKey.test(apiKey.value)) {
        return {
          success: false,
          message: 'toasts.dataVerifying.validateApiKey.pattern',
        }
      }

      await checkApiKey()

      if (!PATTERNS.riotId.test(riotID.value)) {
        puuid.value = ''
        region.value = ''
        return {
          success: false,
          message: 'toasts.dataVerifying.validateRiotId.pattern',
        }
      }

      const accountData = await fetchAccountData(riotID.value)

      puuid.value = accountData.puuid
      region.value = accountData.region

      const result = await updateUserData(backendUrl, { apiKey: apiKey.value, riotID: riotID.value })

      if (!result.success) {
        console.error('Error:', result.error)
      }

      return {
        success: true,
        message: 'toasts.dataVerifying.validationSuccess',
      }
    } catch (error) {
      return handleError(error as AxiosError)
    }
  }

  async function checkApiKey(): Promise<void> {
    const response = await apiClient.get('/v1/version/eu')

    if (response.status !== 200) {
      throw new Error('Invalid API key')
    }
  }

  async function fetchAccountData(riotId: string): Promise<RiotAccountData> {
    const [name, tag] = riotId.split('#')

    if (!name || !tag) {
      throw new Error('Invalid Riot ID format')
    }

    const response = await apiClient.get<RiotAccountResponse>(
      `/v2/account/${encodeURIComponent(name)}/${encodeURIComponent(tag)}?force=true`,
    )

    if (response.data.status !== 200 || !response.data.data) {
      throw new Error('User not found')
    }

    return response.data.data
  }

  function handleError(error: AxiosError): ValidationResult {
    const statusCode = error.response?.status

    return {
      success: false,
      message: statusCode
        ? ERROR_MESSAGES[statusCode.toString() as keyof typeof ERROR_MESSAGES] ||
          ERROR_MESSAGES.default
        : ERROR_MESSAGES.default,
    }
  }

  return { validate }
}
