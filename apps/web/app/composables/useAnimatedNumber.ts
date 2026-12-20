import type { Ref } from 'vue'

export function useAnimatedNumber(
  source: () => number,
  enabled: () => boolean,
  durationMs = 550,
): Ref<number> {
  const display = ref(Math.round(source()))
  let rafId = 0

  const animateTo = (target: number) => {
    if (rafId) cancelAnimationFrame(rafId)
    const shouldSkip =
      !enabled() ||
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (shouldSkip) {
      display.value = Math.round(target)
      return
    }

    const from = display.value
    const delta = target - from
    if (Math.abs(delta) < 1) {
      display.value = Math.round(target)
      return
    }

    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      // Strong ease-out cubic
      const eased = 1 - (1 - t) ** 3
      display.value = Math.round(from + delta * eased)
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)
  }

  watch(source, (next) => {
    animateTo(next)
  })

  onBeforeUnmount(() => {
    if (rafId) cancelAnimationFrame(rafId)
  })

  return display
}
