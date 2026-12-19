import { ForesightManager } from 'js.foresight'

export default defineNuxtPlugin(() => {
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
