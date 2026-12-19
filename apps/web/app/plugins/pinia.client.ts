import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

export default defineNuxtPlugin(({ vueApp }) => {
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)
  vueApp.use(pinia)
})
