<script setup lang="ts">
import { overlayBackground } from '@/utils/overlayColor'
interface Props {
  backgroundColor?: string
  textColor?: string
  primaryTextColor?: string
  winColor?: string
  loseColor?: string
  disabledBackground?: boolean
  disabledGlowEffect?: boolean
  disabledBorder?: boolean
  disabledWinLose?: boolean
  disabledProgress?: boolean
  overlayFont?: string

  riotId?: string
  rankIcon?: string | number
  rank?: string
  level?: number
  seasonWinRate?: number
}

const props = withDefaults(defineProps<Props>(), {
  backgroundColor: '#07090e',
  textColor: '#f2f2f2',
  primaryTextColor: '#B9B4B4',
  winColor: '#00FFE3',
  loseColor: '#FF7986',
  disabledBackground: false,
  disabledGlowEffect: false,
  disabledBorder: false,
  disabledWinLose: false,
  disabledProgress: false,
  overlayFont: 'Inter',

  riotId: 'undefined',
  rankIcon: 'Unranked',
  rank: 'Unranked',
  level: 0,
  seasonWinRate: 0,
})
</script>

<template>
  <div class="new-style flex h-fit w-[360px] flex-col">
    <div
      class="relative flex flex-row items-center rounded-[8px]"
      :style="{
        backgroundColor: disabledBackground
          ? 'transparent'
          : overlayBackground(props.backgroundColor, 'new_v2'),
        fontFamily: props.overlayFont,
      }"
      :class="{ 'border-[2px] border-white/10': !disabledBackground && !disabledBorder }"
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
      <div class="flex h-fit flex-1 flex-row justify-between py-3 pr-7">
        <div class="flex h-fit flex-col justify-center gap-[5px]">
          <span class="text-sm leading-none font-medium text-[var(--primary-text-color)]">
            {{ props.riotId }}
          </span>
          <span
            class="flex flex-row items-center gap-2 text-xl leading-none font-extrabold text-[var(--text-color)] capitalize"
            :class="{ 'drop-shadow-[0px_0px_12px_var(--text-color)]': !disabledGlowEffect }"
          >
            {{ props.rank }}
          </span>
          <span
            class="text-sm leading-none font-medium text-[var(--primary-text-color)] capitalize"
          >
            Level: {{ props.level }}
          </span>
        </div>
        <div v-if="!disabledWinLose" class="flex flex-col items-center justify-center gap-1">
          <span
            class="text-2xl leading-none font-extrabold"
            :class="{
              'drop-shadow-[0px_0px_12px_var(--win-color)]':
                !disabledGlowEffect && props.seasonWinRate > 50,
              'drop-shadow-[0px_0px_12px_var(--lose-color)]':
                !disabledGlowEffect && props.seasonWinRate <= 50,
              'text-[var(--win-color)]': props.seasonWinRate > 50,
              'text-[var(--lose-color)]': props.seasonWinRate <= 50,
            }"
            >{{ props.seasonWinRate }}%</span
          >
          <span class="text-center text-xs leading-none font-medium whitespace-pre-line"
            >Winrate</span
          >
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
