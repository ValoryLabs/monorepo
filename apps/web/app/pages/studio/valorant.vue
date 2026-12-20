<script setup lang="ts">
import { Content, RightSidebar } from '@/components/configurator/valorant'
import { PREVIEW_QUICK_CYCLE } from '@/constants/valorantPreview'
import { useSettingsStore, useValorantOverlayStore } from '@/stores'
import { onKeyStroke } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

definePageMeta({ name: 'studio-valorant' })

const { t } = useI18n()

useHead({
  title: t('pages.configurator.valorant'),
})

const settings = useSettingsStore()
const overlay = useValorantOverlayStore()
const contentRef = ref<InstanceType<typeof Content> | null>(null)

const shouldIgnoreKey = (event: KeyboardEvent): boolean => {
  if (settings.settingsActive || settings.betaModalActive) return true
  if (event.ctrlKey || event.altKey || event.metaKey) return true
  return (
    event.target instanceof HTMLElement &&
    Boolean(event.target.closest('input, textarea, select, [contenteditable]'))
  )
}

onKeyStroke('r', (event) => {
  if (!settings.configuratorActive || shouldIgnoreKey(event) || event.repeat) return
  const snapshot = {
    goalTier: overlay.goalTier,
    tickerMask: overlay.tickerMask,
    overlayStyle: overlay.overlayStyle,
    backgroundColor: overlay.backgroundColor,
    disabledBackground: overlay.disabledBackground,
    disabledBorder: overlay.disabledBorder,
    disabledBlur: overlay.disabledBlur,
    disabledShadow: overlay.disabledShadow,
    disabledBackgroundGradient: overlay.disabledBackgroundGradient,
    disabledGlowEffect: overlay.disabledGlowEffect,
    disabledPeakRankIcon: overlay.disabledPeakRankIcon,
    disabledLeaderboardPlace: overlay.disabledLeaderboardPlace,
    disabledPeakRR: overlay.disabledPeakRR,
    textColor: overlay.textColor,
    primaryTextColor: overlay.primaryTextColor,
    overlayFont: overlay.overlayFont,
    overlayLanguage: overlay.overlayLanguage,
    winColor: overlay.winColor,
    loseColor: overlay.loseColor,
    disabledWinLose: overlay.disabledWinLose,
    disabledLastMatchPoints: overlay.disabledLastMatchPoints,
    disabledSlotUnderline: overlay.disabledSlotUnderline,
    disabledProgress: overlay.disabledProgress,
    progressColor: overlay.progressColor,
    progressBgColor: overlay.progressBgColor,
    capsuleColorMode: overlay.capsuleColorMode,
    capsuleColor: overlay.capsuleColor,
    camBarWidth: overlay.camBarWidth,
    cornerPosition: overlay.cornerPosition,
    disabledAccentBar: overlay.disabledAccentBar,
  }
  overlay.reset()
  toast(t('preview.tools.styleResetToast'), {
    action: {
      label: t('preview.tools.undo'),
      onClick: () => Object.assign(overlay, snapshot),
    },
  })
})

onKeyStroke('f', (event) => {
  if (shouldIgnoreKey(event) || event.repeat) return
  settings.toggleFullscreen()
})

onKeyStroke('g', (event) => {
  if (shouldIgnoreKey(event) || event.repeat) return
  settings.previewGrid = !settings.previewGrid
})

onKeyStroke('b', (event) => {
  if (shouldIgnoreKey(event) || event.repeat) return
  const idx = PREVIEW_QUICK_CYCLE.indexOf(
    settings.previewImage as (typeof PREVIEW_QUICK_CYCLE)[number],
  )
  settings.previewImage = PREVIEW_QUICK_CYCLE[(idx + 1) % PREVIEW_QUICK_CYCLE.length]!
})

onKeyStroke('c', (event) => {
  if (shouldIgnoreKey(event) || event.repeat) return
  settings.requestPreviewAlign('center')
})

onKeyStroke('0', (event) => {
  if (shouldIgnoreKey(event) || event.repeat) return
  settings.previewZoom = 'fit'
})

onKeyStroke('1', (event) => {
  if (shouldIgnoreKey(event) || event.repeat) return
  settings.previewZoom = 1
})

onKeyStroke(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], (event) => {
  if (shouldIgnoreKey(event)) return
  event.preventDefault()
  const step = event.shiftKey ? 10 : 1
  if (event.key === 'ArrowUp') contentRef.value?.nudge(0, -step)
  if (event.key === 'ArrowDown') contentRef.value?.nudge(0, step)
  if (event.key === 'ArrowLeft') contentRef.value?.nudge(-step, 0)
  if (event.key === 'ArrowRight') contentRef.value?.nudge(step, 0)
})
</script>

<template>
  <div class="contents">
    <Content ref="contentRef" />
    <RightSidebar />
  </div>
</template>
