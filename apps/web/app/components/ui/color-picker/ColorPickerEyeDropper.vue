<script setup lang="ts">
import { useEyeDropper } from '@vueuse/core'
import { Pipette } from 'lucide-vue-next'
const emit = defineEmits<{ 'pick-color': [color: string] }>()
const { isSupported, open } = useEyeDropper()
async function pick() {
  try {
    const result = await open()
    if (result?.sRGBHex) emit('pick-color', result.sRGBHex)
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError')) console.warn(error)
  }
}
</script>
<template>
  <button v-if="isSupported" type="button" class="action" aria-label="Eyedropper" @click="pick">
    <Pipette class="size-4" />
  </button>
</template>
