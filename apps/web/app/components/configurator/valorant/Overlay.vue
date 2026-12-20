<script setup lang="ts">
import { getOverlayComponent } from '@/components/overlays/valorant'
import { isCustomPresetStyle } from '@/constants/valorantCustomPresets'
import { isSessionStyle } from '@/constants/valorantSession'
import {
  getAccountInformation,
  getMatchHistory,
  getMMRInformation,
} from '@/services/henrik/playerInformation'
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
  capsuleColorMode,
  capsuleColor,
  camBarWidth,
  cornerPosition,
  disabledAccentBar,
  winColor,
  loseColor,
  overlayStyle,
  overlayFont,
  overlayLanguage,
  disabledPeakRR,
  disabledLeaderboardPlace,
  disabledPeakRankIcon,
  disabledBackground,
  disabledBackgroundGradient,
  disabledBorder,
  disabledBlur,
  disabledShadow,
  disabledGlowEffect,
  disabledLastMatchPoints,
  disabledSlotUnderline,
  disabledWinLose,
  disabledProgress,
} = storeToRefs(valorantOverlayStore)

const { AccountInformation, MMRInformation, lastMatches, winCount, loseCount, seasonWinrate } =
  storeToRefs(valorantStore)

const overlay = computed(() => getOverlayComponent(overlayStyle.value))

onMounted(async () => {
  if (configuratorActive.value) {
    const loadedAccount = await getAccountInformation()
    if (loadedAccount) {
      await Promise.all([getMMRInformation(), getMatchHistory({ preview: true })])
    } else {
      await getMMRInformation()
    }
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
              disabledSlotUnderline: disabledSlotUnderline,
            }
          : isCustomPresetStyle(overlayStyle)
            ? {
                overlayStyle,
                preview: true,
                matches: valorantStore.sessionMatches,
                seasonal: MMRInformation.seasonal,
                capsuleColorMode: capsuleColorMode,
                capsuleColor: capsuleColor,
                camBarWidth: camBarWidth,
                cornerPosition: cornerPosition,
                disabledAccentBar: disabledAccentBar,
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
      :disabled-blur="disabledBlur"
      :disabled-shadow="disabledShadow"
      :disabled-background-gradient="disabledBackgroundGradient"
      :disabled-glow-effect="disabledGlowEffect"
      :disabled-last-match-points="disabledLastMatchPoints"
      :disabled-win-lose="disabledWinLose"
      :disabled-progress="disabledProgress"
      :win-color="winColor"
      :lose-color="loseColor"
      :overlay-font="overlayFont"
      :overlay-language="overlayLanguage"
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
