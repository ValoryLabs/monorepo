<script setup lang="ts">
import { getOverlayComponent } from '@/components/overlays/valorant'
import LiveOverlayEffects from '@/components/overlays/valorant/LiveOverlayEffects.vue'
import { useAnimatedNumber } from '@/composables/useAnimatedNumber'
import { isCustomPresetStyle } from '@/constants/valorantCustomPresets'
import {
  PREVIEW_AGENTS,
  PREVIEW_RANKS,
  buildPreviewScenarioData,
} from '@/constants/valorantPreview'
import { isSessionStyle } from '@/constants/valorantSession'
import { agentCapsuleColor, rankCapsuleColor } from '@/utils/capsuleColor'
import {
  getAccountInformation,
  getMatchHistory,
  getMMRInformation,
} from '@/services/henrik/playerInformation'
import { useSettingsStore, useValorantOverlayStore, useValorantStore } from '@/stores'
import { Camera } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const settingsStore = useSettingsStore()
const {
  configuratorActive,
  previewScenario,
  previewRankOverride,
  previewAgentOverride,
  previewCamMockup,
  previewAnimationEvent,
} = storeToRefs(settingsStore)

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
  autoAccentMode,
  animationsEnabled,
  disabledShieldIndicator,
  agentRoleOverride,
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

const useDemoFallback = computed(
  () => !configuratorActive.value && previewScenario.value === 'live',
)

const mockPayload = computed(() => {
  if (previewScenario.value !== 'live') {
    return buildPreviewScenarioData(
      previewScenario.value,
      previewRankOverride.value,
      previewAgentOverride.value,
    )
  }
  if (useDemoFallback.value) {
    return buildPreviewScenarioData('win', previewRankOverride.value, previewAgentOverride.value)
  }
  return null
})

const effectiveRank = computed(() => {
  if (previewRankOverride.value !== null) {
    return (
      PREVIEW_RANKS.find((r) => r.id === previewRankOverride.value) ?? {
        id: MMRInformation.value.current.tier.id,
        name: MMRInformation.value.current.tier.name,
      }
    )
  }
  return mockPayload.value
    ? { id: mockPayload.value.rankIcon, name: mockPayload.value.rank }
    : MMRInformation.value.current.tier
})

const effectiveMatches = computed(() => {
  const source = mockPayload.value ? mockPayload.value.matches : valorantStore.sessionMatches
  if (!previewAgentOverride.value) return source
  const agent = PREVIEW_AGENTS.find(
    (a) => a.name.toLowerCase() === previewAgentOverride.value?.toLowerCase(),
  )
  if (!agent) return source
  if (!source.length) {
    return buildPreviewScenarioData('win', previewRankOverride.value, agent.name).matches
  }
  return source.map((match, index) =>
    index === 0 ? { ...match, agent: agent.name, agentId: agent.id } : match,
  )
})

const resolvedData = computed(() => {
  const mock = mockPayload.value
  const rank = effectiveRank.value
  const leaderboard =
    previewRankOverride.value !== null
      ? rank.id >= 24
        ? 312
        : null
      : mock
        ? mock.leaderboardPlace
        : MMRInformation.value.leaderboard_placement
  return {
    riotId: mock
      ? mock.riotId
      : `${AccountInformation.value.name}#${AccountInformation.value.tag}`,
    level: mock ? mock.level : AccountInformation.value.account_level,
    rankIcon: rank.id,
    rank: rank.name,
    elo: mock ? mock.elo : MMRInformation.value.current.elo,
    rr: mock ? mock.rr : MMRInformation.value.current.rr,
    ptsDelta: mock ? mock.ptsDelta : MMRInformation.value.current.last_change,
    peakId: mock ? mock.peakId : MMRInformation.value.peak?.tier.id,
    peakName: mock ? mock.peakName : MMRInformation.value.peak?.tier.name,
    peakRR: mock ? mock.peakRR : MMRInformation.value.peak?.rr,
    leaderboardPlace: leaderboard,
    win: mock ? mock.win : winCount.value,
    lose: mock ? mock.lose : loseCount.value,
    seasonWinRate: mock ? mock.seasonWinRate : seasonWinrate.value,
    lastMatches: mock ? mock.lastMatches : lastMatches.value,
    matches: effectiveMatches.value,
    seasonal: mock ? mock.seasonal : MMRInformation.value.seasonal,
  }
})

const showCamMockup = computed(
  () => overlayStyle.value === 'cam_frame_bar' && previewCamMockup.value,
)

const effectiveAccentColor = computed(() => {
  if (autoAccentMode.value === 'rank') {
    return rankCapsuleColor(effectiveRank.value.id)
  }
  if (autoAccentMode.value === 'agent') {
    return agentCapsuleColor(effectiveMatches.value[0]?.agent) ?? progressColor.value
  }
  return progressColor.value
})

const animatedRR = useAnimatedNumber(
  () => resolvedData.value.rr,
  () => animationsEnabled.value,
)

const effectiveShields = computed(() => {
  if (resolvedData.value.rr === 0 && resolvedData.value.rankIcon >= 3) {
    return MMRInformation.value.current.rank_protection_shields || 1
  }
  return MMRInformation.value.current.rank_protection_shields || 0
})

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
  <div :key="overlayStyle" class="preset-preview flex flex-col items-stretch">
    <div
      v-if="showCamMockup"
      class="flex aspect-video items-center justify-center rounded-t-[10px] border border-b-0 border-white/15 bg-zinc-950/65 text-zinc-400 backdrop-blur-sm"
      :style="{ width: `${camBarWidth}px` }"
    >
      <div class="flex flex-col items-center gap-1.5 select-none">
        <Camera class="size-6 opacity-60" :stroke-width="1.6" />
        <span class="text-[11px] font-medium tracking-wide opacity-75">
          {{ t('preview.camPlaceholder') }}
        </span>
      </div>
    </div>
    <div data-overlay-measure class="relative w-max">
      <LiveOverlayEffects
        :enabled="animationsEnabled"
        :overlay-style="overlayStyle"
        :overlay-font="overlayFont"
        :overlay-language="overlayLanguage"
        :background-color="backgroundColor"
        :text-color="textColor"
        :primary-text-color="primaryTextColor"
        :disabled-background="disabledBackground"
        :disabled-border="disabledBorder"
        :disabled-blur="disabledBlur"
        :disabled-shadow="disabledShadow"
        :disabled-glow-effect="disabledGlowEffect"
        :rank-id="resolvedData.rankIcon"
        :rank-name="resolvedData.rank"
        :rr="resolvedData.rr"
        :pts-delta="resolvedData.ptsDelta"
        :win-color="winColor"
        :lose-color="loseColor"
        :accent-color="effectiveAccentColor"
        :shields="effectiveShields"
        :hide-shield="disabledShieldIndicator"
        :manual-event="previewAnimationEvent"
      />
      <component
        :is="overlay"
        v-bind="
          isSessionStyle(overlayStyle)
            ? {
                overlayStyle,
                preview: true,
                matches: resolvedData.matches,
                goalTier: valorantOverlayStore.goalTier,
                tickerMask: valorantOverlayStore.tickerMask,
                disabledSlotUnderline: disabledSlotUnderline,
              }
            : isCustomPresetStyle(overlayStyle)
              ? {
                  overlayStyle,
                  preview: true,
                  matches: resolvedData.matches,
                  seasonal: resolvedData.seasonal,
                  capsuleColorMode: capsuleColorMode,
                  capsuleColor: capsuleColor,
                  agentRoleOverride: agentRoleOverride,
                  camBarWidth: camBarWidth,
                  cornerPosition: cornerPosition,
                  disabledAccentBar: disabledAccentBar,
                }
              : {}
        "
        :background-color="backgroundColor"
        :text-color="textColor"
        :primary-text-color="primaryTextColor"
        :progress-color="effectiveAccentColor"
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
        :rank-icon="resolvedData.rankIcon"
        :rank="resolvedData.rank"
        :elo="resolvedData.elo"
        :win="resolvedData.win"
        :lose="resolvedData.lose"
        :ptsDelta="resolvedData.ptsDelta"
        :rr="animatedRR"
        :lastMatches="resolvedData.lastMatches"
        :seasonWinRate="resolvedData.seasonWinRate"
        :riot-id="resolvedData.riotId"
        :level="resolvedData.level"
        :peakId="resolvedData.peakId"
        :peakName="resolvedData.peakName"
        :peakRR="resolvedData.peakRR"
        :leaderboard-place="resolvedData.leaderboardPlace"
      />
    </div>
  </div>
</template>
