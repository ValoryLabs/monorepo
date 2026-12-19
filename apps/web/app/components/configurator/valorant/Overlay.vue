<script setup lang="ts">
import { getOverlayComponent } from '@/components/overlays/valorant'
import { isCustomPresetStyle } from '@/constants/valorantCustomPresets'
import { isSessionStyle } from '@/constants/valorantSession'
import { getAccountInformation, getMMRInformation } from '@/services/henrik/playerInformation'
import { useSettingsStore, useValorantOverlayStore, useValorantStore } from '@/stores'
import { storeToRefs } from 'pinia'

const settingsStore = useSettingsStore()
const { configuratorActive } = storeToRefs(settingsStore)

const valorantOverlayStore = useValorantOverlayStore()
const valorantStore = useValorantStore()
const {
  backgroundColor,
  textColor,
  primaryTextColor,
  progressColor,
  progressBgColor,
  winColor,
  loseColor,
  overlayStyle,
  overlayFont,
  disabledPeakRR,
  disabledLeaderboardPlace,
  disabledPeakRankIcon,
  disabledBackground,
  disabledBackgroundGradient,
  disabledBorder,
  disabledGlowEffect,
  disabledLastMatchPoints,
  disabledWinLose,
  disabledProgress,
} = storeToRefs(valorantOverlayStore)

const { AccountInformation, MMRInformation, lastMatches, winCount, loseCount, seasonWinrate } =
  storeToRefs(valorantStore)

const overlay = computed(() => getOverlayComponent(overlayStyle.value))

onMounted(() => {
  if (configuratorActive.value) {
    getAccountInformation()
    getMMRInformation()
  }
})
</script>

<template>
  <div :key="overlayStyle" class="preset-preview">
    <component
      :is="overlay"
      v-bind="
        isSessionStyle(overlayStyle)
          ? {
              overlayStyle,
              preview: true,
              matches: valorantStore.sessionMatches,
              goalTier: valorantOverlayStore.goalTier,
              tickerMask: valorantOverlayStore.tickerMask,
            }
          : isCustomPresetStyle(overlayStyle)
            ? {
                overlayStyle,
                preview: true,
                matches: valorantStore.sessionMatches,
              }
            : {}
      "
      :background-color="backgroundColor"
      :text-color="textColor"
      :primary-text-color="primaryTextColor"
      :progress-color="progressColor"
      :progress-bg-color="progressBgColor"
      :disabled-leaderboard-place="disabledLeaderboardPlace"
      :disabled-peak-rank-icon="disabledPeakRankIcon"
      :disabledPeakRR="disabledPeakRR"
      :disabled-background="disabledBackground"
      :disabled-border="disabledBorder"
      :disabled-background-gradient="disabledBackgroundGradient"
      :disabled-glow-effect="disabledGlowEffect"
      :disabled-last-match-points="disabledLastMatchPoints"
      :disabled-win-lose="disabledWinLose"
      :disabled-progress="disabledProgress"
      :win-color="winColor"
      :lose-color="loseColor"
      :overlay-font="overlayFont"
      :rank-icon="MMRInformation.current.tier.id"
      :rank="MMRInformation.current.tier.name"
      :elo="MMRInformation.current.elo"
      :win="winCount"
      :lose="loseCount"
      :ptsDelta="MMRInformation.current.last_change"
      :rr="MMRInformation.current.rr"
      :lastMatches="lastMatches"
      :seasonWinRate="seasonWinrate"
      :riot-id="`${AccountInformation.name}#${AccountInformation.tag}`"
      :level="AccountInformation.account_level"
      :peakId="MMRInformation.peak?.tier.id"
      :peakName="MMRInformation.peak?.tier.name"
      :peakRR="MMRInformation.peak?.rr"
      :leaderboard-place="MMRInformation.leaderboard_placement"
    />
  </div>
</template>
