<script setup lang="ts">
import { definePageMeta, useHead } from '#imports'
import { Content, RightSidebar } from '@/components/features/configuration-page/valorant'
import { useSettingsStore, useValorantOverlayStore } from '@/stores'
import { onKeyStroke } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'configurator-valorant' })

const { t } = useI18n()

useHead({
  title: t('pages.configurator.valorant'),
})

const settings = useSettingsStore()
const overlay = useValorantOverlayStore()

onKeyStroke('r', (event) => {
  if (!settings.configuratorActive || settings.settingsActive || settings.betaModalActive) return
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return
  if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return
  overlay.reset()
})
</script>

<template>
  <div class="contents">
    <Content />
    <RightSidebar />
  </div>
</template>
