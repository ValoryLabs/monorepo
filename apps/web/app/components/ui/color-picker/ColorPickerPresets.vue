<script lang="ts" setup>
defineProps<{
  selectedColor: string
}>()

const emit = defineEmits<{
  select: [color: string]
}>()

const presetColors: string[] = [
  '#f2f2f2',
  '#f25c54',
  '#fa7268',
  '#f1b79b',
  '#ff9e6d',
  '#ff9f00',
  '#f4a300',
  '#09bc8a',
  '#43b2a1',
  '#00ffe3',
  '#4c8c8b',
  '#004f8c',
  '#1a60a8',
  '#07090e',
  '#b4a0d0',
  '#a78ec1',
  '#e8c6d2',
  '#f2c1d1',
  '#bb2649',
  '#ff7986',
]
</script>
<template>
  <div class="grid grid-cols-10 gap-1.5 max-sm:grid-cols-5 pointer-coarse:grid-cols-5">
    <button
      v-for="color in presetColors"
      :key="color"
      type="button"
      :aria-label="color"
      :aria-pressed="selectedColor === color"
      :style="{ backgroundColor: color }"
      class="h-6 cursor-pointer rounded-md border border-white/15 outline-offset-2 hover:outline-1 hover:outline-white/60 focus-visible:outline-2 aria-pressed:outline-2 aria-pressed:outline-white max-sm:h-11 pointer-coarse:h-11 motion-safe:transition-transform motion-safe:active:scale-95"
      @click="emit('select', color)"
    />
  </div>
</template>
