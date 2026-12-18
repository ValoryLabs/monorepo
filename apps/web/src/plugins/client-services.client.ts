import { defineNuxtPlugin } from '#app'
import { MotionPlugin } from '@vueuse/motion'
import { ForesightManager } from 'js.foresight'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

export default defineNuxtPlugin(({ vueApp }) => {
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)
  vueApp.use(pinia).use(MotionPlugin)
  ForesightManager.initialize({
    enableMousePrediction: true,
    trajectoryPredictionTime: 120,
    positionHistorySize: 8,
    defaultHitSlop: {
      top: 30,
      left: 30,
      bottom: 30,
      right: 30,
    },
    touchDeviceStrategy: 'viewport',
    enableScrollPrediction: true,
  })
})
