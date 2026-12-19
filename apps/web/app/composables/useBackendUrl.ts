export function useBackendUrl() {
  return useRuntimeConfig().public.backendUrl.replace(/\/+$/, '')
}
