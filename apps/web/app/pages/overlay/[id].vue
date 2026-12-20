<script setup lang="ts">
import { withDefaultAlpha } from '@/utils/overlayColor'
import { storeToRefs } from 'pinia'

import { Loading } from '@/components/icons/motion-grid'
import { getOverlayComponent } from '@/components/overlays/valorant'
import { isCustomPresetStyle } from '@/constants/valorantCustomPresets'
import { isSessionStyle } from '@/constants/valorantSession'
import { useValorantStore } from '@/stores'

definePageMeta({ name: 'overlay', layout: false })

const route = useRoute()

useHead({
  title: 'Overlay',
})

// Stores
const valorantStore = useValorantStore()
const {
  riotID,
  apiKey,
  AccountInformation,
  MMRInformation,
  lastMatches,
  winCount,
  loseCount,
  seasonWinrate,
} = storeToRefs(valorantStore)

// Composables
const { overlayData, loading, successFetchInfo, loadOverlayData } = useOverlayData(riotID, apiKey)

const { isVisible } = useOverlayScheduler()
const { startPlayerDataUpdates, stopPlayerDataUpdates } = usePlayerDataUpdater()

// Computed properties
// The overlay category picks the data pipeline; overlay_style is only a style
// preset inside a category. Non-valorant categories render a placeholder
// until their components exist.
const overlayComponent = computed(() => {
  const overlayType = overlayData.value?.overlay_type
  if (overlayType && overlayType !== 'valorant') {
    return null
  }
  return getOverlayComponent(overlayData.value?.overlay_style)
})

const unsupportedType = computed(
  () => overlayData.value?.overlay_type && overlayData.value.overlay_type !== 'valorant',
)
const overlayStyle = computed(() => overlayData.value?.overlay_style || 'old')
const disabledBackground = computed(() => overlayData.value?.disabled_background || false)
const disabledBackgroundGradient = computed(
  () => overlayData.value?.disabled_background_gradient || false,
)
const backgroundColor = computed(() => overlayData.value?.background_color || '#07090E')
const primaryTextColor = computed(() => overlayData.value?.primary_color || '#f2f2f2')

import LiveOverlayEffects from '@/components/overlays/valorant/LiveOverlayEffects.vue'
import { useAnimatedNumber } from '@/composables/useAnimatedNumber'
import { agentCapsuleColor, rankCapsuleColor } from '@/utils/capsuleColor'

const effectiveAccentColor = computed(() => {
  const mode = overlayData.value?.auto_accent_mode || 'off'
  if (mode === 'rank') {
    return rankCapsuleColor(MMRInformation.value.current.tier.id)
  }
  if (mode === 'agent') {
    return (
      agentCapsuleColor(valorantStore.sessionMatches[0]?.agent) ??
      overlayData.value?.progress_color
    )
  }
  return overlayData.value?.progress_color
})

const animationsEnabled = computed(() => overlayData.value?.animations_enabled !== false)

const animatedRR = useAnimatedNumber(
  () => MMRInformation.value.current.rr,
  () => animationsEnabled.value,
)

const overlayProps = computed(() => ({
  ...(isSessionStyle(overlayStyle.value)
    ? {
        overlayStyle: overlayStyle.value,
        matches: valorantStore.sessionMatches,
        goalTier: overlayData.value?.goal_tier || 24,
        tickerMask: overlayData.value?.ticker_mask || 31,
        disabledBackground: disabledBackground.value,
        disabledBorder: overlayData.value?.disabled_border,
        disabledGlowEffect: overlayData.value?.disabled_glow_effect,
        disabledWinLose: overlayData.value?.disabled_win_lose,
        disabledProgress: overlayData.value?.disabled_progress,
        disabledLastMatchPoints: overlayData.value?.disabled_last_match_points,
        disabledSlotUnderline: overlayData.value?.disabled_slot_underline,
      }
    : isCustomPresetStyle(overlayStyle.value)
      ? {
          overlayStyle: overlayStyle.value,
          matches: valorantStore.sessionMatches,
          seasonal: MMRInformation.value.seasonal,
          capsuleColorMode: overlayData.value?.capsule_color_mode || 'static',
          capsuleColor: overlayData.value?.capsule_color || '#f4f4f6',
          agentRoleOverride: overlayData.value?.agent_role_override || 'auto',
          camBarWidth: overlayData.value?.cam_bar_width || 360,
          cornerPosition: overlayData.value?.corner_position || 'top_right',
          disabledAccentBar: overlayData.value?.disabled_accent_bar || false,
          disabledBackground: disabledBackground.value,
          disabledBorder: overlayData.value?.disabled_border,
          disabledShadow: overlayData.value?.disabled_shadow,
          disabledGlowEffect: overlayData.value?.disabled_glow_effect,
          disabledWinLose: overlayData.value?.disabled_win_lose,
          disabledProgress: overlayData.value?.disabled_progress,
          disabledLastMatchPoints: overlayData.value?.disabled_last_match_points,
          disabledPeakRR: overlayData.value?.disabled_peak_rr,
          disabledPeakRankIcon: overlayData.value?.disabled_peak_rank_icon,
          disabledLeaderboardPlace: overlayData.value?.disabled_leaderboard_place,
        }
      : overlayData.value),
  'background-color': overlayData.value?.background_color,
  'disabled-blur': overlayData.value?.disabled_blur,
  'text-color': overlayData.value?.text_color,
  'primary-text-color': overlayData.value?.primary_color,
  'progress-color': effectiveAccentColor.value,
  'progress-bg-color': overlayData.value?.progress_bg_color,
  'win-color': overlayData.value?.win_color,
  'lose-color': overlayData.value?.lose_color,
  'overlay-font': overlayData.value?.overlay_font,
  'overlay-language': overlayData.value?.overlay_language || 'auto',
  'rank-icon': MMRInformation.value.current.tier.id,
  rank: MMRInformation.value.current.tier.name,
  elo: MMRInformation.value.current.elo,
  win: winCount.value,
  lose: loseCount.value,
  ptsDelta: MMRInformation.value.current.last_change,
  rr: animatedRR.value,
  lastMatches: lastMatches.value,
  seasonWinRate: seasonWinrate.value,
  'riot-id': `${AccountInformation.value.name}#${AccountInformation.value.tag}`,
  level: AccountInformation.value.account_level,
  peakId: MMRInformation.value.peak?.tier.id,
  peakName: MMRInformation.value.peak?.tier.name,
  peakRR: MMRInformation.value.peak?.rr,
  'leaderboard-place': MMRInformation.value.leaderboard_placement,
}))

const brandingStyles = computed(() => {
  const baseStyles = `color: ${primaryTextColor.value}`

  if (overlayStyle.value !== 'old') {
    return disabledBackground.value
      ? baseStyles
      : `${baseStyles}; background-color: ${withDefaultAlpha(backgroundColor.value, '80')}`
  }

  return disabledBackgroundGradient.value
    ? baseStyles
    : `${baseStyles}; background-color: #00000080`
})

const brandingClasses = computed(() => {
  const shouldShowBackground =
    overlayStyle.value !== 'old' ? !disabledBackground.value : !disabledBackgroundGradient.value

  return shouldShowBackground ? 'rounded-b-lg px-3 py-px' : ''
})

// Watchers
watch(
  () => String(route.params.id),
  (newId: string) => {
    loadOverlayData(newId)
  },
)

watch(successFetchInfo, (isSuccess) => {
  if (isSuccess) {
    startPlayerDataUpdates()
  } else {
    stopPlayerDataUpdates()
  }
})

// Lifecycle
onMounted(() => {
  loadOverlayData(String(route.params.id))
})

onUnmounted(() => {
  stopPlayerDataUpdates()
})
</script>

<template>
  <div>
    <div v-if="loading" class="flex h-10 w-dvw items-center justify-center">
      <Loading />
    </div>

    <div
      v-else-if="!loading && !successFetchInfo"
      class="flex h-10 w-dvw items-center justify-center text-red-500"
    >
      ERROR: Failed to load overlay data
    </div>

    <div v-else-if="successFetchInfo && overlayData" class="flex flex-col items-center">
      <div
        v-if="unsupportedType"
        class="flex h-40 w-dvw items-center justify-center text-sm"
        :style="{ color: overlayData.text_color }"
      >
        {{ overlayData.overlay_type }} overlays are not supported yet
      </div>
      <div v-else class="relative w-max">
        <LiveOverlayEffects
          :enabled="animationsEnabled"
          :overlay-style="overlayStyle"
          :overlay-font="overlayData?.overlay_font"
          :overlay-language="overlayData?.overlay_language || 'auto'"
          :background-color="overlayData?.background_color"
          :text-color="overlayData?.text_color"
          :primary-text-color="overlayData?.primary_color"
          :disabled-background="disabledBackground"
          :disabled-border="overlayData?.disabled_border"
          :disabled-blur="overlayData?.disabled_blur"
          :disabled-shadow="overlayData?.disabled_shadow"
          :disabled-glow-effect="overlayData?.disabled_glow_effect"
          :rank-id="MMRInformation.current.tier.id"
          :rank-name="MMRInformation.current.tier.name"
          :rr="MMRInformation.current.rr"
          :pts-delta="MMRInformation.current.last_change"
          :win-color="overlayData?.win_color"
          :lose-color="overlayData?.lose_color"
          :accent-color="effectiveAccentColor"
          :shields="MMRInformation.current.rank_protection_shields || 0"
          :hide-shield="overlayData?.disabled_shield_indicator"
        />
        <component :is="overlayComponent" v-bind="overlayProps" />
      </div>

      <Transition name="branding">
        <div
          v-show="isVisible && overlayStyle !== 'alerts'"
          class="inline-flex w-fit gap-1 text-[0.7rem] font-bold uppercase"
          :style="brandingStyles"
          :class="brandingClasses"
        >
          <span class="font-medium">SHOW STATS WITH</span> VALORY.SU
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.branding-enter-active,
.branding-leave-active {
  transition: opacity 0.2s linear;
}

.branding-enter-from,
.branding-leave-to {
  opacity: 0;
}
</style>
