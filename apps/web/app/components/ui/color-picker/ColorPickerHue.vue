<script setup lang="ts">
const hue = defineModel<number>('hue', { required: true })
</script>
<template>
  <input
    v-model.number="hue"
    type="range"
    min="0"
    max="360"
    step="1"
    class="color-range"
    aria-label="Hue"
    style="--track: linear-gradient(to right, red, yellow, lime, aqua, blue, magenta, red)"
  />
</template>
