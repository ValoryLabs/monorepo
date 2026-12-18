<script setup lang="ts">
import { useHead, useSeoMeta } from '#imports'
import NewOverlay from '@/components/features/overlays/valorant/NewOverlay.vue'
import { demoOverlaySize, demoOverlayStats } from '@/data/demoOverlay'
import { useI18n } from 'vue-i18n'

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
