<script setup lang="ts">
import { overlayBackground } from '@/utils/overlayColor'
import { getOverlayCopy, localizeRank } from '@/utils/overlayI18n'
import { ArrowDown, ArrowUp } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

interface Props {
  backgroundColor?: string
  textColor?: string
  primaryTextColor?: string
  winColor?: string
  loseColor?: string
  disabledBackground?: boolean
  disabledBorder?: boolean
  disabledBlur?: boolean
  disabledGlowEffect?: boolean
  disabledWinLose?: boolean
  disabledProgress?: boolean
  overlayFont?: string
  overlayLanguage?: string

  rankIcon?: string | number
  rank?: string
  rr?: number
  elo?: number
  win?: number
  lose?: number
  ptsDelta?: number
  lastMatches?: string[]
  seasonWinRate?: number
}

const props = withDefaults(defineProps<Props>(), {
  backgroundColor: '#07090e',
  textColor: '#f2f2f2',
  primaryTextColor: '#B9B4B4',
  winColor: '#00FFE3',
  loseColor: '#FF7986',
  disabledBackground: false,
  disabledBorder: false,
  disabledBlur: false,
  disabledGlowEffect: false,
  disabledWinLose: false,
  disabledProgress: false,
  overlayFont: 'Inter',
  overlayLanguage: 'auto',

  rankIcon: 'Unranked',
  rank: 'Unranked',
  rr: 0,
  elo: 0,
  win: 0,
  lose: 0,
  ptsDelta: 0,
  lastMatches: () => ['-', '-', '-', '-', '-'],
  seasonWinRate: 0,
})

const { locale } = useI18n()
const text = computed(() => getOverlayCopy(props.overlayLanguage, locale.value))
const displayRank = computed(() => localizeRank(props.rank, props.overlayLanguage, locale.value))
</script>

<template>
  <div class="new-style flex h-fit w-[360px] flex-col">
    <div
      class="relative flex flex-row items-center rounded-[8px]"
      :style="{
        backgroundColor: disabledBackground
          ? 'transparent'
          : overlayBackground(props.backgroundColor, 'new'),
        fontFamily: props.overlayFont,
      }"
      :class="{
        'border-[2px] border-white/10': !disabledBackground && !disabledBorder,
        'backdrop-blur-md': !disabledBlur,
        'h-fit': disabledBackground,
      }"
    >
      <div class="relative px-5 py-7">
        <img
          :src="`/ranks/${props.rankIcon.toString()}.webp`"
          class="relative z-10"
          alt=""
          height="55"
          width="55"
          fetchpriority="high"
        />
        <img
          v-if="!disabledGlowEffect"
          :src="`/ranks/${props.rankIcon.toString()}.webp`"
          class="absolute top-1/2 left-1/2 z-0 size-14 max-w-[unset] -translate-x-1/2 -translate-y-1/2 transform blur-[20px]"
          alt=""
          height="55"
          width="55"
          fetchpriority="high"
        />
      </div>
      <div class="flex h-fit flex-row py-3">
        <div class="flex h-fit flex-col gap-[5px]">
          <span
            class="text-[18px] leading-none font-bold text-[var(--primary-text-color)] uppercase"
          >
            {{ displayRank }}
          </span>
          <span
            class="flex flex-row items-center gap-2 text-base leading-none font-medium text-[var(--text-color)] uppercase"
          >
            {{ props.elo }} elo - {{ props.rr }} rr
            <span
              v-if="props.ptsDelta > 0 || props.ptsDelta < 0"
              class="inline-flex items-center gap-1 text-[10px] font-medium"
              :class="{
                'drop-shadow-[0px_0px_6px_var(--win-color)]':
                  !disabledGlowEffect && props.ptsDelta > 0,
                'drop-shadow-[0px_0px_6px_var(--lose-color)]':
                  !disabledGlowEffect && props.ptsDelta < 0,
                'text-[var(--win-color)]': props.ptsDelta > 0,
                'text-[var(--lose-color)]': props.ptsDelta < 0,
              }"
              >{{ props.ptsDelta > 0 ? '+' + props.ptsDelta : props.ptsDelta }}

              <ArrowUp class="size-3" v-if="props.ptsDelta > 0" />
              <ArrowDown class="size-3" v-else-if="props.ptsDelta < 0"
            /></span>
          </span>
          <div v-if="!disabledWinLose" class="mt-[2px] flex flex-row items-center gap-2">
            <div
              class="flex h-5 w-5 flex-col items-center justify-center rounded-[4px] text-xs leading-none font-bold"
              v-for="(result, index) in lastMatches"
              :key="index"
              :class="{
                'text-[var(--win-color)]': result === 'Win',
                'drop-shadow-[0px_0px_12px_var(--win-color)]':
                  !disabledGlowEffect && result === 'Win',
                'text-[var(--lose-color)]': result === 'Lose',
                'drop-shadow-[0px_0px_12px_var(--lose-color)]':
                  !disabledGlowEffect && result === 'Lose',
                'text-[var(--primary-text-color)]': result === 'Draw' || result === '-',
                'drop-shadow-[0px_0px_12px_var(--primary-text-color)]':
                  (!disabledGlowEffect && result === 'Draw') || result === '-',
              }"
              :style="{
                backgroundColor: 'color-mix(in srgb, currentColor 50%, transparent)',
              }"
            >
              <span v-if="result === 'Win'">{{ text.winShort }}</span>
              <span v-else-if="result === 'Lose'">{{ text.loseShort }}</span>
              <span v-else-if="result === 'Draw'">{{ text.drawShort }}</span>
              <span v-else> - </span>
            </div>
            <span class="text-sm leading-none font-bold text-[var(--text-color)]">{{
              `${props.seasonWinRate}%`
            }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.new-style {
  --text-color: v-bind(textColor);
  --primary-text-color: v-bind(primaryTextColor);
  --win-color: v-bind(winColor);
  --lose-color: v-bind(loseColor);
}
</style>
