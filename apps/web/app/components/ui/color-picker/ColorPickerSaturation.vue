<script setup lang="ts">
const props = defineProps<{ saturation: number; brightness: number; hue: number }>()
const emit = defineEmits<{ update: [h: number, s: number, v: number] }>()
const clamp = (n: number) => Math.min(1, Math.max(0, n))

function move(e: PointerEvent) {
  const pad = e.currentTarget as HTMLElement
  if (!pad.hasPointerCapture(e.pointerId)) return
  const rect = pad.getBoundingClientRect()
  emit(
    'update',
    props.hue,
    clamp((e.clientX - rect.left) / rect.width),
    clamp(1 - (e.clientY - rect.top) / rect.height),
  )
}
function start(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0) return
  const pad = e.currentTarget as HTMLElement
  pad.setPointerCapture(e.pointerId)
  move(e)
}
function adjust(e: KeyboardEvent) {
  const step = e.shiftKey ? 0.1 : 0.01
  const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
  const dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')
  if (!dx && !dy) return
  e.preventDefault()
  emit(
    'update',
    props.hue,
    clamp(props.saturation + dx * step),
    clamp(props.brightness + dy * step),
  )
}
</script>
<template>
  <div
    role="slider"
    tabindex="0"
    aria-label="S / V"
    :aria-valuenow="Math.round(saturation * 100)"
    :aria-valuetext="`S ${Math.round(saturation * 100)}%, V ${Math.round(brightness * 100)}%`"
    class="pad relative h-[clamp(7rem,25dvh,11rem)] touch-none cursor-crosshair rounded-lg select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    :style="{ backgroundColor: `hsl(${hue} 100% 50%)` }"
    @pointerdown="start"
    @pointermove="move"
    @keydown="adjust"
  >
    <span
      class="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_#0005,0_1px_5px_#0008] motion-safe:transition-transform"
      :style="{ left: saturation * 100 + '%', top: (1 - brightness) * 100 + '%' }"
    />
  </div>
</template>
<style scoped>
.pad {
  background-image:
    linear-gradient(to top, black, transparent), linear-gradient(to right, white, transparent);
}
.pad:active span {
  scale: 1.25;
}
</style>
