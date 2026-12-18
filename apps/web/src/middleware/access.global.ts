import { defineNuxtRouteMiddleware, navigateTo } from '#imports'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  if (!to.meta.requiresAuth && to.name !== 'signin' && to.name !== 'callback') return

  if (to.meta.requiresAuth) {
    const { isMobile } = await import('@basitcodeenv/vue3-device-detect')
    if (isMobile) return navigateTo('/not-supported')
  }

  const { useAuthStore } = await import('@/stores/useAuthStore')
  const { isAuthenticated } = useAuthStore()
  if (to.meta.requiresAuth && !isAuthenticated) {
    return navigateTo({ path: '/sign-in', query: { redirect: to.fullPath } })
  }
  if (isAuthenticated && ['signin', 'callback', 'configurator'].includes(String(to.name))) {
    return navigateTo({ name: 'configurator-home' })
  }
})
