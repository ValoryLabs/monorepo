<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    target: HTMLElement | null
    distance?: number
  }>(),
  { distance: 64 },
)

const topFade = ref(0)
const bottomFade = ref(0)

const clamp = (value: number) => Math.max(0, Math.min(1, value / props.distance))

let resizeObserver: ResizeObserver | null = null
let mutationObserver: MutationObserver | null = null

const updateEdges = () => {
  const el = props.target
  if (!el) {
    topFade.value = 0
    bottomFade.value = 0
    return
  }
  const remaining = el.scrollHeight - el.clientHeight - el.scrollTop
  topFade.value = clamp(el.scrollTop)
  bottomFade.value = clamp(remaining)
}

const cleanup = () => {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
  resizeObserver = null
  mutationObserver = null
}

watch(
  () => props.target,
  (el, prev) => {
    prev?.removeEventListener('scroll', updateEdges)
    cleanup()
    if (!el) return
    el.addEventListener('scroll', updateEdges, { passive: true })
    resizeObserver = new ResizeObserver(updateEdges)
    resizeObserver.observe(el)
    if (el.firstElementChild) resizeObserver.observe(el.firstElementChild)
    mutationObserver = new MutationObserver(() => requestAnimationFrame(updateEdges))
    mutationObserver.observe(el, { childList: true, subtree: true, attributes: true })
    requestAnimationFrame(updateEdges)
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('resize', updateEdges, { passive: true })
})

onBeforeUnmount(() => {
  props.target?.removeEventListener('scroll', updateEdges)
  window.removeEventListener('resize', updateEdges)
  cleanup()
})
</script>

<template>
  <div
    class="pointer-events-none"
    aria-hidden="true"
    :style="{
      '--top-fade': String(topFade),
      '--bottom-fade': String(bottomFade),
    }"
  >
    <div class="edge top-0 h-8" />
    <div class="edge top-0 h-16" />
    <div class="edge bottom-0 h-10" />
    <div class="edge bottom-0 h-20" />
  </div>
</template>

<style scoped>
.edge {
  position: absolute;
  inset-inline: 0;
  z-index: 20;
  pointer-events: none;
  --direction: to bottom;
  opacity: var(--top-fade, 0);
  background: linear-gradient(
    var(--direction),
    color-mix(in srgb, var(--background) 85%, transparent),
    color-mix(in srgb, var(--background) 35%, transparent),
    transparent
  );
  mask-image: linear-gradient(var(--direction), black 40%, transparent);
  backdrop-filter: blur(3px);
}

.edge:nth-child(n + 3) {
  --direction: to top;
  opacity: var(--bottom-fade, 0);
}

.edge:nth-child(odd) {
  backdrop-filter: blur(2px);
}

@media print, (forced-colors: active), (prefers-reduced-transparency: reduce) {
  .edge {
    display: none;
  }
}
</style>
