<script setup lang="ts">
import { overlayBackground } from '@/utils/overlayColor'
import { getOverlayEventCopy, localizeRank } from '@/utils/overlayI18n'
import { Flame, Shield, TrendingDown, TrendingUp, Trophy } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

export type LiveAnimationEventType = 'rank_up' | 'derank' | 'rr_gain' | 'rr_loss' | 'streak'

const props = withDefaults(
  defineProps<{
    enabled?: boolean
    overlayStyle?: string
    overlayFont?: string
    overlayLanguage?: string
    backgroundColor?: string
    textColor?: string
    primaryTextColor?: string
    disabledBackground?: boolean
    disabledBorder?: boolean
    disabledBlur?: boolean
    disabledShadow?: boolean
    disabledGlowEffect?: boolean
    rankId?: number
    rankName?: string
    rr?: number
    ptsDelta?: number
    winColor?: string
    loseColor?: string
    accentColor?: string
    shields?: number
    hideShield?: boolean
    manualEvent?: { type: LiveAnimationEventType; seq: number } | null
  }>(),
  {
    enabled: true,
    overlayStyle: 'new',
    overlayFont: 'Inter',
    overlayLanguage: 'auto',
    backgroundColor: '#0a0c12',
    textColor: '#f2f2f2',
    primaryTextColor: '#b9b4b4',
    disabledBackground: false,
    disabledBorder: false,
    disabledBlur: false,
    disabledShadow: false,
    disabledGlowEffect: false,
    rankId: 0,
    rankName: 'Unranked',
    rr: 0,
    ptsDelta: 0,
    winColor: '#00FFE3',
    loseColor: '#FF7986',
    accentColor: '#00FFE3',
    shields: 0,
    hideShield: false,
    manualEvent: null,
  },
)

const { locale } = useI18n()
const copy = computed(() => getOverlayEventCopy(props.overlayLanguage, locale.value))
const displayRank = computed(() =>
  localizeRank(props.rankName, props.overlayLanguage, locale.value),
)

const surfaceBg = computed(() =>
  props.disabledBackground ? 'transparent' : overlayBackground(props.backgroundColor, props.overlayStyle),
)

const sharedClasses = computed(() => ({
  border: !props.disabledBorder,
  'backdrop-blur-md': !props.disabledBlur,
  'shadow-xl': !props.disabledShadow,
}))

const bannerStyle = computed(() => {
  const color = banner.value?.color ?? props.accentColor
  return {
    fontFamily: props.overlayFont,
    backgroundColor: surfaceBg.value,
    borderColor: props.disabledBorder ? 'transparent' : `${color}66`,
    color,
    boxShadow:
      !props.disabledShadow && !props.disabledGlowEffect
        ? `0 6px 24px ${color}33`
        : undefined,
    textShadow: !props.disabledGlowEffect ? `0 0 10px ${color}40` : undefined,
  }
})

const shieldStyle = computed(() => ({
  fontFamily: props.overlayFont,
  backgroundColor: surfaceBg.value,
  borderColor: props.disabledBorder ? 'transparent' : 'rgba(56, 189, 248, 0.4)',
  boxShadow:
    !props.disabledShadow && !props.disabledGlowEffect
      ? '0 6px 20px rgba(56, 189, 248, 0.22)'
      : undefined,
}))

interface BannerState {
  type: LiveAnimationEventType
  title: string
  subtitle: string
  color: string
}

const banner = ref<BannerState | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null
let prevRankId = props.rankId
let prevRR = props.rr

const showBanner = (state: BannerState) => {
  banner.value = state
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    banner.value = null
  }, 3600)
}

const fireEvent = (type: LiveAnimationEventType) => {
  if (!props.enabled) return
  switch (type) {
    case 'rank_up':
      showBanner({
        type,
        title: copy.value.rankUp,
        subtitle: displayRank.value,
        color: props.winColor,
      })
      break
    case 'derank':
      showBanner({
        type,
        title: copy.value.derank,
        subtitle: displayRank.value,
        color: props.loseColor,
      })
      break
    case 'rr_gain':
      showBanner({
        type,
        title: `+${Math.max(1, Math.abs(props.ptsDelta || 24))} RR`,
        subtitle: copy.value.victory,
        color: props.winColor,
      })
      break
    case 'rr_loss':
      showBanner({
        type,
        title: `−${Math.max(1, Math.abs(props.ptsDelta || 18))} RR`,
        subtitle: copy.value.defeat,
        color: props.loseColor,
      })
      break
    case 'streak':
      showBanner({
        type,
        title: copy.value.winStreak,
        subtitle: copy.value.onFire,
        color: props.accentColor,
      })
      break
  }
}

watch(
  () => props.enabled,
  (isEnabled) => {
    if (!isEnabled && banner.value) {
      banner.value = null
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
    }
  },
)

watch(
  () => props.manualEvent,
  (event) => {
    if (event) fireEvent(event.type)
  },
)

watch(
  () => [props.rankId, props.rr] as const,
  ([nextRank, nextRR]) => {
    if (!props.enabled) {
      prevRankId = nextRank
      prevRR = nextRR
      return
    }
    if (prevRankId > 0 && nextRank > 0 && nextRank !== prevRankId) {
      fireEvent(nextRank > prevRankId ? 'rank_up' : 'derank')
    } else if (prevRR !== nextRR && prevRankId === nextRank && prevRankId > 0) {
      const diff = nextRR - prevRR
      if (Math.abs(diff) >= 5) {
        showBanner({
          type: diff > 0 ? 'rr_gain' : 'rr_loss',
          title: `${diff > 0 ? '+' : '−'}${Math.abs(diff)} RR`,
          subtitle: diff > 0 ? copy.value.victory : copy.value.defeat,
          color: diff > 0 ? props.winColor : props.loseColor,
        })
      }
    }
    prevRankId = nextRank
    prevRR = nextRR
  },
)

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div class="pointer-events-none absolute -top-2.5 right-0 left-0 z-30 flex items-center justify-between gap-2">
    <!-- Event popup inheriting the active overlay preset's visual settings -->
    <Transition
      enter-from-class="opacity-0 -translate-y-2 scale-95"
      leave-to-class="opacity-0 -translate-y-1.5 scale-95"
      enter-active-class="motion-safe:transition-[opacity,transform] motion-safe:duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]"
      leave-active-class="motion-safe:transition-[opacity,transform] motion-safe:duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
    >
      <div
        v-if="banner && enabled"
        class="inline-flex -translate-y-full items-center gap-2 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase"
        :class="sharedClasses"
        :style="bannerStyle"
      >
        <Trophy v-if="banner.type === 'rank_up'" class="size-3.5" aria-hidden="true" />
        <TrendingDown v-else-if="banner.type === 'derank' || banner.type === 'rr_loss'" class="size-3.5" aria-hidden="true" />
        <Flame v-else-if="banner.type === 'streak'" class="size-3.5" aria-hidden="true" />
        <TrendingUp v-else class="size-3.5" aria-hidden="true" />
        <span>{{ banner.title }}</span>
        <span
          class="text-[10px] font-semibold"
          :style="{ color: primaryTextColor, textShadow: 'none' }"
        >
          {{ banner.subtitle }}
        </span>
      </div>
    </Transition>

    <!-- Rank Protection Shield indicator inheriting overlay styling -->
    <div
      v-if="shields > 0 && !hideShield"
      class="ml-auto inline-flex -translate-y-1/2 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide text-sky-300"
      :class="sharedClasses"
      :style="shieldStyle"
      :title="copy.shieldTitle(shields)"
    >
      <Shield class="size-3 fill-sky-400/25" aria-hidden="true" />
      <span>×{{ shields }}</span>
    </div>
  </div>
</template>
