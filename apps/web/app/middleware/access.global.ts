export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  if (!to.meta.requiresAuth && to.name !== 'signin' && to.name !== 'callback') return

  if (to.meta.requiresAuth) {
    const { isMobile } = await import('@basitcodeenv/vue3-device-detect')
    if (isMobile && ['studio', 'studio-home'].includes(String(to.name))) {
      return navigateTo({ name: 'studio-valorant' })
    }
    if (isMobile && to.name !== 'studio-valorant') return navigateTo('/not-supported')
  }

  const { useAuthStore } = await import('@/stores/useAuthStore')
  const { isAuthenticated } = useAuthStore()
  if (to.meta.requiresAuth && !isAuthenticated) {
    return navigateTo({ path: '/sign-in', query: { redirect: to.fullPath } })
  }
  if (isAuthenticated && ['signin', 'callback', 'studio'].includes(String(to.name))) {
    return navigateTo({ name: 'studio-home' })
  }
})
