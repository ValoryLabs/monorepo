import { useValorantStore } from '@/stores'
import axios from 'axios'
import { storeToRefs } from 'pinia'

export const apiClient = axios.create({
  baseURL: 'https://beta.api.henrikdev.xyz/valorant',
  timeout: 10000,
  headers: {
    accept: 'application/json',
  },
})

// HenrikDev allows 30 requests per minute per key; keep a headroom of five
// requests and hold excess calls in a FIFO queue instead of racing 429s.
// The window is per browser context, which matches the quota's per-key scope
// for a single OBS browser source.
const RATE_WINDOW_MS = 60_000
const RATE_MAX_REQUESTS = 25

const requestTimestamps: number[] = []
const rateWaiters: Array<() => void> = []

function releaseRateSlot(): void {
  const now = Date.now()
  while (requestTimestamps.length > 0 && now - (requestTimestamps[0] ?? 0) > RATE_WINDOW_MS) {
    requestTimestamps.shift()
  }
  while (requestTimestamps.length < RATE_MAX_REQUESTS && rateWaiters.length > 0) {
    const wake = rateWaiters.shift()
    requestTimestamps.push(now)
    wake?.()
  }
}

function acquireRateSlot(): Promise<void> {
  const now = Date.now()
  while (requestTimestamps.length > 0 && now - (requestTimestamps[0] ?? 0) > RATE_WINDOW_MS) {
    requestTimestamps.shift()
  }

  if (requestTimestamps.length < RATE_MAX_REQUESTS) {
    requestTimestamps.push(now)
    return Promise.resolve()
  }

  const { promise, resolve } = Promise.withResolvers<void>()
  rateWaiters.push(resolve)
  return promise
}

apiClient.interceptors.request.use(
  async (config) => {
    const valorantStore = useValorantStore()
    const { apiKey } = storeToRefs(valorantStore)

    if (apiKey.value) {
      config.params = {
        ...config.params,
        api_key: apiKey.value,
      }
    } else {
      console.warn('API Key is not installed in Pinia!')
    }

    await acquireRateSlot()
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

apiClient.interceptors.response.use(
  (response) => {
    releaseRateSlot()
    return response
  },
  (error) => {
    releaseRateSlot()
    console.error('API error:', error)
    return Promise.reject(error)
  },
)

export default apiClient
