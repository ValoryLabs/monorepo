<script setup lang="ts">
defineProps<{ hex: string }>()
const alpha = defineModel<number>('alpha', { required: true })
</script>
<template>
  <input
    v-model.number="alpha"
    type="range"
    min="0"
    max="100"
    step="1"
    class="color-range"
    aria-label="Alpha"
    :style="{
      '--track': `linear-gradient(to right, transparent, ${hex}), repeating-conic-gradient(#888 0 25%, #fff 0 50%) 0 0/10px 10px`,
    }"
  />
</template>
