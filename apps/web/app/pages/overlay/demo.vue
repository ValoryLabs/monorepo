<script setup lang="ts">
import NewOverlay from '@/components/overlays/valorant/NewOverlay.vue'
import { demoOverlaySize, demoOverlayStats } from '@/constants/demoOverlay'
import { useI18n } from 'vue-i18n'

definePageMeta({ layout: false })

const { t } = useI18n()

useHead({
  title: () => t('landing.setup.demo.title'),
  htmlAttrs: { class: 'bg-transparent!' },
  bodyAttrs: { class: 'bg-transparent!' },
})
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <main
    class="grid grid-cols-1 place-items-center overflow-hidden"
    :style="{ maxWidth: `${demoOverlaySize.width}px`, minHeight: `${demoOverlaySize.height}px` }"
  >
    <NewOverlay v-bind="demoOverlayStats" :rank="t('landing.preview.rank')" class="max-w-full" />
  </main>
</template>
