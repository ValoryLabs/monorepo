<script setup lang="ts">
import type { CustomPresetStyle } from '@/constants/valorantCustomPresets'
import { demoMatches, tiers, type SessionMatch } from '@/constants/valorantSession'
import { overlayBackground, progressBackground } from '@/utils/overlayColor'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Globe } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })

interface Props {
  overlayStyle: CustomPresetStyle
  preview?: boolean
  matches?: SessionMatch[]

  backgroundColor?: string
  textColor?: string
  primaryTextColor?: string
  progressColor?: string
  progressBgColor?: string
  winColor?: string
  loseColor?: string
  overlayFont?: string

  disabledBackground?: boolean
  disabledBorder?: boolean
  disabledGlowEffect?: boolean
  disabledWinLose?: boolean
  disabledProgress?: boolean
  disabledLastMatchPoints?: boolean
  disabledPeakRR?: boolean
  disabledPeakRankIcon?: boolean
  disabledLeaderboardPlace?: boolean

  rankIcon?: string | number
  rank?: string
  rr?: number
  elo?: number
  win?: number
  lose?: number
  ptsDelta?: number
  lastMatches?: string[]
  seasonWinRate?: number
  riotId?: string
  leaderboardPlace?: number | null
  peakId?: string | number
  peakName?: string
  peakRR?: number
}

const props = withDefaults(defineProps<Props>(), {
  preview: false,
  matches: () => [],
  backgroundColor: '#0a0c11',
  textColor: '#f5f6f8',
  primaryTextColor: '#b9b4b4',
  progressColor: '#ff4655',
  progressBgColor: '#f2f2f2',
  winColor: '#4ade80',
  loseColor: '#f87171',
  overlayFont: 'Geist',
  disabledBackground: false,
  disabledBorder: false,
  disabledGlowEffect: false,
  disabledWinLose: false,
  disabledProgress: false,
  disabledLastMatchPoints: false,
  disabledPeakRR: false,
  disabledPeakRankIcon: false,
  disabledLeaderboardPlace: false,
  rankIcon: 0,
  rank: 'Unranked',
  rr: 0,
  elo: 0,
  win: 0,
  lose: 0,
  ptsDelta: 0,
  lastMatches: () => ['-', '-', '-', '-', '-'],
  seasonWinRate: 0,
  riotId: 'Player#VAL',
  leaderboardPlace: null,
  peakId: 0,
  peakName: 'Unranked',
  peakRR: 0,
})

const gradId = `spark-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const agentImgFailed = ref(false)

const tierId = computed(() => {
  const n = Number(props.rankIcon)
  return Number.isFinite(n) && n >= 3 && n <= 27 ? n : 0
})

const rankSrc = (id: string | number | undefined) => {
  const n = Number(id)
  return Number.isFinite(n) && n >= 3 && n <= 27 ? `/ranks/${n}.webp` : '/ranks/Unranked.webp'
}

const currentRankSrc = computed(() => rankSrc(props.rankIcon))
const peakRankSrc = computed(() => rankSrc(props.peakId))

const shortRank = computed(() => {
  const r = (props.rank || 'Unranked').trim()
  if (/unranked/i.test(r)) return 'UNR'
  if (/radiant/i.test(r)) return 'RAD'
  const match = r.match(/^([A-Za-z]+)\s*(\d+)?$/)
  if (!match) return r.slice(0, 6).toUpperCase()
  const base = match[1]!
  const num = match[2] ?? ''
  const abbr =
    base.toLowerCase() === 'ascendant'
      ? 'ASC'
      : base.toLowerCase() === 'immortal'
        ? 'IMM'
        : base.toLowerCase() === 'diamond'
          ? 'DIA'
          : base.toLowerCase() === 'platinum'
            ? 'PLA'
            : base.toLowerCase() === 'gold'
              ? 'GLD'
              : base.toLowerCase() === 'silver'
                ? 'SLV'
                : base.toLowerCase() === 'bronze'
                  ? 'BRZ'
                  : base.toLowerCase() === 'iron'
                    ? 'IRN'
                    : base.slice(0, 3).toUpperCase()
  return num ? `${abbr} ${num}` : abbr
})

const shortNameForTier = (id: number) => {
  const name = tiers[id - 3]
  if (!name) return '—'
  if (name === 'Radiant') return 'RAD'
  const parts = name.split(' ')
  const base = parts[0]!
  const abbr =
    base === 'Ascendant'
      ? 'ASC'
      : base === 'Immortal'
        ? 'IMM'
        : base === 'Diamond'
          ? 'DIA'
          : base === 'Platinum'
            ? 'PLA'
            : base === 'Gold'
              ? 'GLD'
              : base === 'Silver'
                ? 'SLV'
                : base === 'Bronze'
                  ? 'BRZ'
                  : base === 'Iron'
                    ? 'IRN'
                    : base.slice(0, 3).toUpperCase()
  return parts[1] ? `${abbr} ${parts[1]}` : abbr
}

const prevTierId = computed(() => (tierId.value > 3 ? tierId.value - 1 : 0))
const nextTierId = computed(() => (tierId.value >= 3 && tierId.value < 27 ? tierId.value + 1 : 0))
const clampedRR = computed(() => Math.min(100, Math.max(0, Number(props.rr) || 0)))
const rrLeft = computed(() => (nextTierId.value ? Math.max(0, 100 - clampedRR.value) : 0))
const filledSegments = computed(() => Math.round(clampedRR.value / 10))

const games = computed<SessionMatch[]>(() =>
  props.matches.length ? props.matches : props.preview ? demoMatches : [],
)

const latest = computed(() => games.value[0] ?? null)
watch(
  () => latest.value?.agentId,
  () => {
    agentImgFailed.value = false
  },
)

const sumKills = computed(() => games.value.reduce((n, g) => n + g.kills, 0))
const sumDeaths = computed(() => games.value.reduce((n, g) => n + g.deaths, 0))
const sumHeadshots = computed(() => games.value.reduce((n, g) => n + g.headshots, 0))
const sumHits = computed(() => games.value.reduce((n, g) => n + g.hits, 0))
const avgKD = computed(() =>
  games.value.length ? (sumKills.value / Math.max(1, sumDeaths.value)).toFixed(2) : '—',
)
const avgHS = computed(() =>
  sumHits.value ? Math.round((sumHeadshots.value * 100) / sumHits.value) : 0,
)
const latestHS = computed(() =>
  latest.value && latest.value.hits
    ? Math.round((latest.value.headshots * 100) / latest.value.hits)
    : 0,
)
const netSessionRR = computed(() => {
  if (games.value.length && games.value.some((g) => g.rr != null)) {
    return games.value.reduce((n, g) => n + (g.rr ?? 0), 0)
  }
  return props.ptsDelta
})

const formatDelta = (n: number) => (n > 0 ? `+${n}` : `${n}`)
const deltaColor = (n: number) =>
  n > 0 ? props.winColor : n < 0 ? props.loseColor : props.primaryTextColor

// Radial gauge math (r = 30)
const radialRadius = 30
const radialCircumference = 2 * Math.PI * radialRadius
const radialOffset = computed(() => radialCircumference * (1 - clampedRR.value / 100))

// Sparkline series derived from real matches backwards from current ELO
const sparkSeries = computed(() => {
  const currentElo = Number(props.elo) || 0
  if (!games.value.length) {
    return props.preview
      ? [currentElo - 52, currentElo - 68, currentElo - 44, currentElo - 28, currentElo - 43, currentElo - 17, currentElo]
      : [currentElo, currentElo]
  }
  const recent = games.value.slice(0, 6)
  const values = [currentElo]
  let cursor = currentElo
  for (const g of recent) {
    cursor -= g.rr ?? 0
    values.unshift(cursor)
  }
  return values.length >= 2 ? values : [currentElo, currentElo]
})

const sparkW = 164
const sparkH = 42
const sparkPad = 4
const sparkPoints = computed(() => {
  const vals = sparkSeries.value
  const min = Math.min(...vals) - 6
  const max = Math.max(...vals) + 6
  const span = Math.max(1, max - min)
  return vals.map((v, i) => ({
    x: (i / Math.max(1, vals.length - 1)) * (sparkW - sparkPad * 2) + sparkPad,
    y: sparkH - ((v - min) / span) * (sparkH - sparkPad * 2) - sparkPad,
    v,
  }))
})
const sparkLinePath = computed(() =>
  sparkPoints.value
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' '),
)
const sparkAreaPath = computed(() => {
  const pts = sparkPoints.value
  if (!pts.length) return ''
  return `${sparkLinePath.value} L ${pts.at(-1)!.x.toFixed(1)} ${sparkH} L ${pts[0]!.x.toFixed(1)} ${sparkH} Z`
})
const sparkLast = computed(() => sparkPoints.value.at(-1) ?? { x: sparkW - sparkPad, y: sparkH / 2 })
const sparkPositive = computed(() => netSessionRR.value >= 0)

const scorestripMatches = computed(() => games.value.slice(0, 5))
const pixelLastMatches = computed(() => props.lastMatches.slice(0, 5))

const panelBg = computed(() =>
  props.disabledBackground ? 'transparent' : overlayBackground(props.backgroundColor, 'new'),
)
const borderClass = computed(() =>
  !props.disabledBackground && !props.disabledBorder ? 'border border-white/14' : '',
)
const trackBg = computed(() => progressBackground(props.progressBgColor, 'new'))
const rootVars = computed(() => ({
  fontFamily: props.overlayFont,
  color: props.textColor,
  '--c-text': props.textColor,
  '--c-muted': props.primaryTextColor,
  '--c-win': props.winColor,
  '--c-lose': props.loseColor,
  '--c-progress': props.progressColor,
  '--c-progress-bg': trackBg.value,
}))
const iconGlow = computed(() =>
  !props.disabledGlowEffect ? 'drop-shadow-[0_0_12px_rgba(255,255,255,0.26)]' : '',
)
const textGlow = (color: string) =>
  !props.disabledGlowEffect ? { textShadow: `0 0 12px color-mix(in srgb, ${color} 45%, transparent)` } : {}
</script>

<template>
  <!-- 01: Chip -->
  <div
    v-if="props.overlayStyle === 'chip'"
    class="inline-flex h-11 items-center gap-2.5 rounded-full pr-4 pl-2 shadow-[0_6px_20px_rgba(0,0,0,0.4)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <img :src="currentRankSrc" alt="" class="size-7 shrink-0" :class="iconGlow" />
    <span class="text-sm font-semibold tracking-[-0.01em]">{{ props.rr }} RR</span>
    <template v-if="!props.disabledLastMatchPoints">
      <span class="h-3.5 w-px bg-white/15" />
      <span
        class="text-xs font-semibold"
        :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
      >
        {{ formatDelta(props.ptsDelta) }}
      </span>
    </template>
  </div>

  <!-- 02: Corner Tag -->
  <div
    v-else-if="props.overlayStyle === 'corner_tag'"
    class="corner-clip relative inline-flex h-[52px] items-center gap-3 pr-6 pl-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="!props.disabledBackground && !props.disabledBorder ? 'border-l-2' : ''"
    :style="{ ...rootVars, backgroundColor: panelBg, borderLeftColor: props.progressColor }"
  >
    <img :src="currentRankSrc" alt="" class="size-8 shrink-0" :class="iconGlow" />
    <div class="flex flex-col leading-none">
      <span class="text-[11px] font-medium tracking-[0.12em] opacity-70 uppercase" :style="{ color: props.primaryTextColor }">
        {{ shortRank }}
      </span>
      <span class="mt-1 text-[17px] font-semibold tracking-[0.02em]">{{ props.rr }} RR</span>
    </div>
    <span
      v-if="!props.disabledWinLose"
      class="ml-1.5 inline-flex items-center gap-1.5 text-xs font-medium"
      :style="{ color: props.seasonWinRate >= 50 ? props.winColor : props.loseColor }"
    >
      <span class="size-1.5 rounded-full bg-current" />
      {{ props.seasonWinRate }}%
    </span>
  </div>

  <!-- 03: Vertical Totem -->
  <div
    v-else-if="props.overlayStyle === 'vertical_totem'"
    class="flex w-[112px] flex-col items-center gap-3 rounded-2xl px-3 py-4 text-center shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <img :src="currentRankSrc" alt="" class="size-12 shrink-0" :class="iconGlow" />
    <div class="flex flex-col items-center leading-none">
      <span class="text-[10px] tracking-[0.1em] opacity-70 uppercase" :style="{ color: props.primaryTextColor }">
        {{ shortRank }}
      </span>
      <span class="mt-1.5 text-[28px] font-semibold tracking-[-0.03em]">{{ props.rr }}</span>
      <span class="mt-1 text-[10px] tracking-[0.12em] opacity-55 uppercase" :style="{ color: props.primaryTextColor }">
        RR
      </span>
    </div>
    <div
      v-if="!props.disabledProgress"
      class="h-1.5 w-full overflow-hidden rounded-full"
      :style="{ backgroundColor: trackBg }"
    >
      <div class="h-full rounded-full" :style="{ width: `${clampedRR}%`, backgroundColor: props.progressColor }" />
    </div>
    <div v-if="!props.disabledWinLose" class="flex w-full items-center justify-between text-[11px] font-medium">
      <span :style="{ color: props.winColor }">{{ props.win }}W</span>
      <span class="opacity-30">/</span>
      <span :style="{ color: props.loseColor }">{{ props.lose }}L</span>
    </div>
  </div>

  <!-- 04: Pure Type -->
  <div
    v-else-if="props.overlayStyle === 'pure_type'"
    class="inline-flex flex-col gap-1.5 tabular-nums"
    :style="{ ...rootVars, textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)' }"
  >
    <div class="flex items-center gap-2">
      <span class="h-[2px] w-5 shadow-[0_1px_6px_rgba(0,0,0,0.6)]" :style="{ backgroundColor: props.progressColor }" />
      <span class="text-[11px] font-medium tracking-[0.14em] opacity-85 uppercase" :style="{ color: props.primaryTextColor }">
        {{ props.riotId }}
      </span>
    </div>
    <div class="flex items-baseline gap-2.5 leading-none">
      <span class="text-[30px] font-semibold tracking-[-0.03em]">{{ props.rank }}</span>
      <span class="text-[15px] font-medium opacity-80">{{ props.rr }} RR</span>
      <span
        v-if="!props.disabledLastMatchPoints"
        class="text-[13px] font-semibold"
        :style="{ color: deltaColor(props.ptsDelta) }"
      >
        {{ formatDelta(props.ptsDelta) }}
      </span>
    </div>
    <div v-if="!props.disabledWinLose" class="text-xs font-medium opacity-80" :style="{ color: props.primaryTextColor }">
      {{ props.win }}W {{ props.lose }}L · {{ props.seasonWinRate }}% winrate · {{ props.elo }} ELO
    </div>
  </div>

  <!-- 05: Pixel Badge -->
  <div
    v-else-if="props.overlayStyle === 'pixel_badge'"
    class="w-[286px] px-3.5 py-2.5 shadow-[4px_4px_0_rgba(0,0,0,0.75)] tabular-nums"
    :class="!props.disabledBackground && !props.disabledBorder ? 'border-2 border-white/85' : ''"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-9 shrink-0" :class="iconGlow" />
        <div class="leading-none">
          <div class="text-[20px] font-semibold tracking-[0.04em] uppercase">{{ shortRank }}</div>
          <div
            v-if="!props.disabledLastMatchPoints"
            class="mt-0.5 text-[13px] font-medium"
            :style="{ color: deltaColor(props.ptsDelta) }"
          >
            {{ formatDelta(props.ptsDelta) }} RR LAST
          </div>
        </div>
      </div>
      <div class="text-right leading-none">
        <div class="text-[24px] font-semibold">{{ props.rr }}</div>
        <div class="text-[11px] opacity-60" :style="{ color: props.primaryTextColor }">RR</div>
      </div>
    </div>
    <div v-if="!props.disabledProgress || !props.disabledWinLose" class="mt-2.5 flex items-center justify-between gap-2">
      <div v-if="!props.disabledProgress" class="flex gap-1">
        <span
          v-for="i in 10"
          :key="i"
          class="h-2.5 w-3"
          :style="{ backgroundColor: i <= filledSegments ? props.progressColor : trackBg }"
        />
      </div>
      <div v-if="!props.disabledWinLose" class="flex gap-1 text-[12px] font-semibold leading-none">
        <span
          v-for="(m, i) in pixelLastMatches"
          :key="i"
          :style="{
            color:
              m === 'Win'
                ? props.winColor
                : m === 'Lose'
                  ? props.loseColor
                  : props.primaryTextColor,
          }"
        >
          {{ m === 'Win' ? 'W' : m === 'Lose' ? 'L' : m === 'Draw' ? 'D' : '-' }}
        </span>
      </div>
    </div>
  </div>

  <!-- 06: VCT Lower Third -->
  <div
    v-else-if="props.overlayStyle === 'vct_lower_third'"
    class="relative w-full max-w-[420px] overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-stretch">
      <div
        class="flex w-[64px] shrink-0 items-center justify-center px-2"
        :style="{ backgroundColor: props.disabledBackground ? 'transparent' : props.progressColor }"
      >
        <img :src="currentRankSrc" alt="" class="size-11 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
      </div>
      <div class="flex flex-1 items-center justify-between gap-4 px-4 py-2.5">
        <div class="leading-none">
          <div class="text-[11px] font-semibold tracking-[0.14em] opacity-65 uppercase" :style="{ color: props.primaryTextColor }">
            {{ props.riotId }}
          </div>
          <div class="mt-1 text-[22px] font-bold tracking-[0.02em] uppercase">
            {{ props.rank }}
          </div>
          <div
            v-if="!props.disabledWinLose || !props.disabledLastMatchPoints"
            class="mt-1 flex items-center gap-2 text-[12px] font-semibold"
            :style="{ color: props.primaryTextColor }"
          >
            <template v-if="!props.disabledWinLose">
              <span>{{ props.win }}–{{ props.lose }}</span>
              <span class="opacity-35">·</span>
              <span>{{ props.seasonWinRate }}% WR</span>
            </template>
            <template v-if="!props.disabledLastMatchPoints">
              <span v-if="!props.disabledWinLose" class="opacity-35">·</span>
              <span :style="{ color: deltaColor(props.ptsDelta) }">
                {{ formatDelta(props.ptsDelta) }} RR
              </span>
            </template>
          </div>
        </div>
        <div class="text-right leading-none">
          <div class="text-[32px] font-bold tracking-[-0.02em]">{{ props.rr }}</div>
          <div class="text-[11px] font-semibold tracking-[0.16em] opacity-60 uppercase" :style="{ color: props.primaryTextColor }">
            RR
          </div>
        </div>
      </div>
    </div>
    <div v-if="!props.disabledProgress" class="h-[3px] w-full" :style="{ backgroundColor: trackBg }">
      <div class="h-full" :style="{ width: `${clampedRR}%`, backgroundColor: props.progressColor }" />
    </div>
  </div>

  <!-- 07: Tactical Bracket -->
  <div
    v-else-if="props.overlayStyle === 'tactical_bracket'"
    class="relative w-full max-w-[360px] px-4 py-3 backdrop-blur-sm tabular-nums"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <template v-if="!props.disabledBorder">
      <span class="pointer-events-none absolute top-0 left-0 size-2.5 border-t border-l" :style="{ borderColor: props.progressColor }" />
      <span class="pointer-events-none absolute top-0 right-0 size-2.5 border-t border-r border-white/45" />
      <span class="pointer-events-none absolute bottom-0 left-0 size-2.5 border-b border-l border-white/45" />
      <span class="pointer-events-none absolute bottom-0 right-0 size-2.5 border-b border-r" :style="{ borderColor: props.progressColor }" />
    </template>

    <div class="flex items-center justify-between text-[10px] tracking-[0.1em] opacity-65 uppercase" :style="{ color: props.primaryTextColor }">
      <span>{{ props.riotId }}</span>
      <span v-if="props.leaderboardPlace && !props.disabledLeaderboardPlace">#{{ props.leaderboardPlace }}</span>
      <span v-else>{{ props.elo }} ELO</span>
    </div>
    <div class="mt-2 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <img :src="currentRankSrc" alt="" class="size-10 shrink-0" :class="iconGlow" />
        <div class="leading-none">
          <div class="text-[15px] font-semibold uppercase">{{ props.rank }}</div>
          <div class="mt-1 text-[11px] opacity-70" :style="{ color: props.primaryTextColor }">
            ELO {{ props.elo }}<template v-if="games.length"> · KD {{ avgKD }}</template>
          </div>
        </div>
      </div>
      <div class="text-right leading-none">
        <div class="text-[18px] font-semibold">
          {{ props.rr }}<span class="ml-0.5 text-[11px] opacity-60">RR</span>
        </div>
        <div
          v-if="!props.disabledLastMatchPoints"
          class="mt-1 text-[11px] font-semibold"
          :style="{ color: deltaColor(props.ptsDelta) }"
        >
          {{ formatDelta(props.ptsDelta) }}
        </div>
      </div>
    </div>
    <div v-if="!props.disabledProgress" class="mt-2.5 grid grid-cols-10 gap-1">
      <span
        v-for="i in 10"
        :key="i"
        class="h-1"
        :style="{ backgroundColor: i <= filledSegments ? props.progressColor : trackBg }"
      />
    </div>
  </div>

  <!-- 08: Split Capsule -->
  <div
    v-else-if="props.overlayStyle === 'split_capsule'"
    class="inline-flex h-[60px] items-stretch overflow-hidden rounded-full shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center gap-2.5 bg-[#f4f4f6] pr-4 pl-3 text-[#121215]">
      <img :src="currentRankSrc" alt="" class="size-9 shrink-0" />
      <div class="leading-none">
        <div class="text-[11px] font-medium tracking-[0.04em] text-[#121215]/60 uppercase">
          {{ shortRank }}
        </div>
        <div class="mt-0.5 text-[17px] font-semibold">{{ props.rr }} RR</div>
      </div>
    </div>
    <div v-if="!props.disabledWinLose || !props.disabledLastMatchPoints" class="flex items-center gap-4 px-5">
      <div v-if="!props.disabledWinLose" class="leading-none">
        <div class="text-[10px] tracking-[0.08em] opacity-60 uppercase" :style="{ color: props.primaryTextColor }">
          Session
        </div>
        <div class="mt-1 text-sm font-semibold">
          <span :style="{ color: props.winColor }">{{ props.win }}W</span>
          <span class="mx-1 opacity-30">·</span>
          <span :style="{ color: props.loseColor }">{{ props.lose }}L</span>
        </div>
      </div>
      <span v-if="!props.disabledWinLose && !props.disabledLastMatchPoints" class="h-6 w-px bg-white/12" />
      <div v-if="!props.disabledLastMatchPoints" class="leading-none">
        <div class="text-[10px] tracking-[0.08em] opacity-60 uppercase" :style="{ color: props.primaryTextColor }">
          Last
        </div>
        <div class="mt-1 text-sm font-semibold" :style="{ color: deltaColor(props.ptsDelta) }">
          {{ formatDelta(props.ptsDelta) }}
        </div>
      </div>
    </div>
  </div>

  <!-- 09: Broadcast Ticker -->
  <div
    v-else-if="props.overlayStyle === 'broadcast_ticker'"
    class="flex w-full max-w-[560px] items-center justify-between gap-2 overflow-hidden rounded-xl px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center gap-2.5 pr-1">
      <img :src="currentRankSrc" alt="" class="size-7 shrink-0" :class="iconGlow" />
      <span class="text-sm font-semibold whitespace-nowrap">{{ shortRank }}</span>
    </div>
    <span class="h-5 w-px bg-white/12" />
    <div class="text-center leading-tight">
      <div class="text-[10px] opacity-60" :style="{ color: props.primaryTextColor }">RR</div>
      <div class="text-[13px] font-semibold">{{ props.rr }}</div>
    </div>
    <template v-if="!props.disabledWinLose">
      <span class="h-5 w-px bg-white/12" />
      <div class="text-center leading-tight">
        <div class="text-[10px] opacity-60" :style="{ color: props.primaryTextColor }">W / L</div>
        <div class="text-[13px] font-semibold">{{ props.win }}–{{ props.lose }}</div>
      </div>
    </template>
    <span class="h-5 w-px bg-white/12" />
    <div class="text-center leading-tight">
      <div class="text-[10px] opacity-60" :style="{ color: props.primaryTextColor }">K/D</div>
      <div class="text-[13px] font-semibold">{{ avgKD }}</div>
    </div>
    <span class="h-5 w-px bg-white/12" />
    <div class="text-center leading-tight">
      <div class="text-[10px] opacity-60" :style="{ color: props.primaryTextColor }">HS%</div>
      <div class="text-[13px] font-semibold">{{ games.length ? `${avgHS}%` : '—' }}</div>
    </div>
    <span class="h-5 w-px bg-white/12" />
    <div class="text-center leading-tight">
      <div class="text-[10px] opacity-60" :style="{ color: props.primaryTextColor }">Δ RR</div>
      <div class="text-[13px] font-semibold" :style="{ color: deltaColor(netSessionRR) }">
        {{ formatDelta(netSessionRR) }}
      </div>
    </div>
    <template v-if="props.leaderboardPlace && !props.disabledLeaderboardPlace">
      <span class="h-5 w-px bg-white/12" />
      <div class="flex items-center gap-1 text-xs font-medium opacity-80">
        <Globe :size="12" class="opacity-60" />
        #{{ props.leaderboardPlace }}
      </div>
    </template>
  </div>

  <!-- 10: Match Scorestrip -->
  <div
    v-else-if="props.overlayStyle === 'match_scorestrip'"
    class="w-full max-w-[450px] rounded-xl p-3 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-8 shrink-0" :class="iconGlow" />
        <div class="leading-none">
          <span class="text-[15px] font-semibold">{{ props.rank }}</span>
          <span class="ml-2 text-xs opacity-65" :style="{ color: props.primaryTextColor }">{{ props.rr }} RR</span>
        </div>
      </div>
      <div
        v-if="!props.disabledWinLose"
        class="text-xs font-semibold"
        :style="{ color: deltaColor(netSessionRR) }"
      >
        {{ props.win }}W {{ props.lose }}L · {{ formatDelta(netSessionRR) }} RR
      </div>
    </div>
    <div
      v-if="scorestripMatches.length"
      class="mt-2.5 grid gap-1.5"
      :style="{ gridTemplateColumns: `repeat(${scorestripMatches.length}, minmax(0, 1fr))` }"
    >
      <div
        v-for="m in scorestripMatches"
        :key="m.id"
        class="flex flex-col items-center rounded-md border px-1.5 py-1.5 leading-none"
        :style="{
          borderColor:
            m.result === 'Win'
              ? `color-mix(in srgb, ${props.winColor} 30%, transparent)`
              : m.result === 'Lose'
                ? `color-mix(in srgb, ${props.loseColor} 30%, transparent)`
                : 'rgba(255,255,255,0.12)',
          backgroundColor:
            m.result === 'Win'
              ? `color-mix(in srgb, ${props.winColor} 12%, transparent)`
              : m.result === 'Lose'
                ? `color-mix(in srgb, ${props.loseColor} 12%, transparent)`
                : 'rgba(255,255,255,0.06)',
        }"
      >
        <span class="text-[10px] opacity-70" :style="{ color: props.primaryTextColor }">{{ m.map }}</span>
        <span
          class="mt-1 text-xs font-semibold"
          :style="{
            color:
              m.result === 'Win'
                ? props.winColor
                : m.result === 'Lose'
                  ? props.loseColor
                  : props.textColor,
          }"
        >
          {{ m.won }}–{{ m.lost }}
        </span>
      </div>
    </div>
    <div v-else class="mt-2.5 border-t border-white/10 pt-2 text-center text-xs opacity-60">
      Waiting for first match
    </div>
  </div>

  <!-- 11: Radial Gauge -->
  <div
    v-else-if="props.overlayStyle === 'radial_gauge'"
    class="inline-flex items-center gap-4 rounded-2xl py-3 pr-5 pl-3 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="relative flex size-[72px] shrink-0 items-center justify-center">
      <svg v-if="!props.disabledProgress" viewBox="0 0 72 72" class="absolute inset-0 -rotate-90">
        <circle cx="36" cy="36" :r="radialRadius" fill="none" :stroke="trackBg" stroke-width="3.5" />
        <circle
          cx="36"
          cy="36"
          :r="radialRadius"
          fill="none"
          :stroke="props.progressColor"
          stroke-width="3.5"
          stroke-linecap="round"
          :stroke-dasharray="radialCircumference"
          :stroke-dashoffset="radialOffset"
        />
      </svg>
      <img :src="currentRankSrc" alt="" class="relative z-10 size-10" :class="iconGlow" />
    </div>
    <div class="flex flex-col gap-1 leading-none">
      <span class="text-[11px] font-medium opacity-65" :style="{ color: props.primaryTextColor }">
        ELO {{ props.elo }}
      </span>
      <span class="text-[20px] font-semibold tracking-[-0.02em]">{{ props.rank }}</span>
      <div class="mt-1 flex items-center gap-2.5 text-xs font-medium">
        <span>{{ props.rr }} / 100 RR</span>
        <template v-if="!props.disabledLastMatchPoints">
          <span class="opacity-30">·</span>
          <span :style="{ color: deltaColor(props.ptsDelta) }">
            {{ formatDelta(props.ptsDelta) }}
          </span>
        </template>
      </div>
    </div>
  </div>

  <!-- 12: Road to Next Tier -->
  <div
    v-else-if="props.overlayStyle === 'road_to_next_tier'"
    class="w-full max-w-[390px] rounded-2xl p-4 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-baseline justify-between text-xs">
      <span class="font-medium opacity-70" :style="{ color: props.primaryTextColor }">
        {{ nextTierId ? `Next: ${shortNameForTier(nextTierId)}` : 'Top Tier' }}
      </span>
      <span class="font-semibold">
        {{ nextTierId ? `${rrLeft} RR left` : `${props.rr} RR` }}
      </span>
    </div>
    <div class="mt-3 flex items-center gap-2.5">
      <div class="flex flex-col items-center gap-1 opacity-45">
        <img :src="rankSrc(prevTierId || tierId)" alt="" class="size-7" />
        <span class="text-[10px] font-medium">{{ prevTierId ? shortNameForTier(prevTierId) : '—' }}</span>
      </div>
      <div class="h-[2px] flex-1" :style="{ backgroundColor: props.winColor, opacity: 0.7 }" />
      <div class="flex flex-col items-center gap-1">
        <div class="rounded-full border border-white/20 bg-white/8 p-1">
          <img :src="currentRankSrc" alt="" class="size-9" :class="iconGlow" />
        </div>
        <span class="text-[10px] font-semibold">{{ props.rr }} RR</span>
      </div>
      <div
        v-if="!props.disabledProgress"
        class="relative h-[3px] flex-1 overflow-hidden rounded-full"
        :style="{ backgroundColor: trackBg }"
      >
        <div class="h-full rounded-full" :style="{ width: `${clampedRR}%`, backgroundColor: props.progressColor }" />
      </div>
      <div class="flex flex-col items-center gap-1 opacity-75">
        <img :src="rankSrc(nextTierId || tierId)" alt="" class="size-7" />
        <span class="text-[10px] font-medium">{{ nextTierId ? shortNameForTier(nextTierId) : 'MAX' }}</span>
      </div>
    </div>
  </div>

  <!-- 13: RR Sparkline -->
  <div
    v-else-if="props.overlayStyle === 'rr_sparkline'"
    class="w-full max-w-[370px] rounded-2xl p-4 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-10 shrink-0" :class="iconGlow" />
        <div class="leading-none">
          <div class="text-xs opacity-65" :style="{ color: props.primaryTextColor }">{{ props.rank }}</div>
          <div class="mt-1 text-[20px] font-semibold">{{ props.rr }} RR</div>
        </div>
      </div>
      <div class="text-right leading-none">
        <div
          class="inline-flex items-center gap-0.5 text-xs font-semibold"
          :style="{ color: deltaColor(netSessionRR) }"
        >
          <ArrowUpRight v-if="sparkPositive" :size="13" />
          <ArrowDownRight v-else :size="13" />
          {{ formatDelta(netSessionRR) }}
        </div>
        <div class="mt-1 text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">
          {{ sparkSeries.length }} games
        </div>
      </div>
    </div>
    <div class="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-2.5">
      <div class="text-[11px] leading-tight opacity-70" :style="{ color: props.primaryTextColor }">
        <div>ELO {{ props.elo }}</div>
        <div v-if="!props.disabledWinLose" class="mt-0.5">{{ props.win }}W · {{ props.lose }}L</div>
      </div>
      <svg :viewBox="`0 0 ${sparkW} ${sparkH}`" class="h-[42px] w-[164px] shrink-0 overflow-visible">
        <defs>
          <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" :stop-color="sparkPositive ? props.winColor : props.loseColor" stop-opacity="0.28" />
            <stop offset="100%" :stop-color="sparkPositive ? props.winColor : props.loseColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path :d="sparkAreaPath" :fill="`url(#${gradId})`" />
        <path
          :d="sparkLinePath"
          fill="none"
          :stroke="sparkPositive ? props.winColor : props.loseColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle
          :cx="sparkLast.x"
          :cy="sparkLast.y"
          r="3.5"
          :fill="props.backgroundColor"
          :stroke="sparkPositive ? props.winColor : props.loseColor"
          stroke-width="2"
        />
      </svg>
    </div>
  </div>

  <!-- 14: Session Grid -->
  <div
    v-else-if="props.overlayStyle === 'session_grid'"
    class="grid w-full max-w-[360px] grid-cols-[96px_1fr] overflow-hidden rounded-2xl shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex flex-col items-center justify-center gap-1.5 border-r border-white/10 bg-white/[0.03] px-3 py-4 text-center">
      <img :src="currentRankSrc" alt="" class="size-12 shrink-0" :class="iconGlow" />
      <span class="text-[11px] font-medium opacity-75" :style="{ color: props.primaryTextColor }">{{ shortRank }}</span>
    </div>
    <div class="grid grid-cols-2">
      <div class="border-r border-b border-white/10 px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">Rating</div>
        <div class="mt-0.5 text-[20px] leading-tight font-semibold">
          {{ props.rr }} <span class="text-xs font-normal opacity-60">RR</span>
        </div>
      </div>
      <div class="border-b border-white/10 px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">Last</div>
        <div
          class="mt-0.5 text-[20px] leading-tight font-semibold"
          :style="{ color: props.disabledLastMatchPoints ? props.textColor : deltaColor(props.ptsDelta) }"
        >
          {{ props.disabledLastMatchPoints ? `${props.elo}` : formatDelta(props.ptsDelta) }}
        </div>
      </div>
      <div class="border-r border-white/10 px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">Session</div>
        <div class="mt-0.5 text-[15px] font-semibold">
          {{ props.disabledWinLose ? `${props.elo} ELO` : `${props.win}W · ${props.lose}L` }}
        </div>
      </div>
      <div class="px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">Winrate</div>
        <div class="mt-0.5 text-[15px] font-semibold">{{ props.seasonWinRate }}%</div>
      </div>
    </div>
  </div>

  <!-- 15: Peak vs Now -->
  <div
    v-else-if="props.overlayStyle === 'peak_vs_now'"
    class="w-full max-w-[370px] rounded-2xl px-4 py-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5 opacity-80">
        <img v-if="!props.disabledPeakRankIcon" :src="peakRankSrc" alt="" class="size-10 shrink-0" />
        <div class="leading-tight">
          <div class="text-[10px] font-medium opacity-60" :style="{ color: props.primaryTextColor }">Peak</div>
          <div class="text-sm font-semibold">{{ props.peakName }}</div>
          <div v-if="!props.disabledPeakRR" class="text-[11px] opacity-65" :style="{ color: props.primaryTextColor }">
            {{ props.peakRR }} RR
          </div>
        </div>
      </div>
      <ArrowRight :size="16" class="shrink-0 opacity-35" />
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-11 shrink-0" :class="iconGlow" />
        <div class="leading-tight">
          <div class="text-[10px] font-medium opacity-60" :style="{ color: props.primaryTextColor }">Now</div>
          <div class="text-[15px] font-semibold">{{ props.rank }}</div>
          <div class="text-[11px]" :style="{ color: deltaColor(props.ptsDelta) }">
            {{ props.rr }} RR<template v-if="!props.disabledLastMatchPoints"> · {{ formatDelta(props.ptsDelta) }}</template>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="(props.leaderboardPlace && !props.disabledLeaderboardPlace) || !props.disabledWinLose"
      class="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] opacity-70"
      :style="{ color: props.primaryTextColor }"
    >
      <span v-if="props.leaderboardPlace && !props.disabledLeaderboardPlace">
        Leaderboard #{{ props.leaderboardPlace }}
      </span>
      <span v-else>ELO {{ props.elo }}</span>
      <span v-if="!props.disabledWinLose">{{ props.win }}W {{ props.lose }}L ({{ props.seasonWinRate }}%)</span>
    </div>
  </div>

  <!-- 17: Frost Glass -->
  <div
    v-else-if="props.overlayStyle === 'frost_glass'"
    class="w-full max-w-[340px] rounded-2xl px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl tabular-nums"
    :class="!props.disabledBackground && !props.disabledBorder ? 'border border-white/22' : ''"
    :style="{
      ...rootVars,
      backgroundColor: props.disabledBackground
        ? 'transparent'
        : `color-mix(in srgb, ${props.backgroundColor} 18%, rgba(255, 255, 255, 0.09))`,
    }"
  >
    <div class="flex items-center gap-3.5">
      <img :src="currentRankSrc" alt="" class="size-12 shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]" />
      <div class="min-w-0 flex-1 leading-tight">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-[18px] font-semibold tracking-[-0.02em]">{{ props.rank }}</span>
          <span
            v-if="!props.disabledLastMatchPoints"
            class="text-xs font-semibold"
            :style="{ color: deltaColor(props.ptsDelta) }"
          >
            {{ formatDelta(props.ptsDelta) }}
          </span>
        </div>
        <div class="mt-0.5 text-xs opacity-80" :style="{ color: props.primaryTextColor }">
          {{ props.rr }} RR<template v-if="!props.disabledWinLose"> · {{ props.win }}W {{ props.lose }}L · {{ props.seasonWinRate }}%</template>
        </div>
        <div
          v-if="!props.disabledProgress"
          class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
          :style="{ backgroundColor: trackBg }"
        >
          <div class="h-full rounded-full" :style="{ width: `${clampedRR}%`, backgroundColor: props.progressColor }" />
        </div>
      </div>
    </div>
  </div>

  <!-- 19: Cam Frame Bar -->
  <div
    v-else-if="props.overlayStyle === 'cam_frame_bar'"
    class="flex h-11 w-full max-w-[360px] items-center justify-between gap-3 px-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] tabular-nums"
    :class="!props.disabledBackground && !props.disabledBorder ? 'border-t-2' : ''"
    :style="{ ...rootVars, backgroundColor: panelBg, borderTopColor: props.progressColor }"
  >
    <div class="flex items-center gap-2">
      <img :src="currentRankSrc" alt="" class="size-7 shrink-0" :class="iconGlow" />
      <span class="text-[13px] font-semibold">{{ shortRank }}</span>
      <span class="text-xs opacity-65" :style="{ color: props.primaryTextColor }">{{ props.rr }} RR</span>
    </div>
    <div v-if="!props.disabledWinLose" class="text-xs font-medium">
      <span :style="{ color: props.winColor }">{{ props.win }}W</span>
      <span class="mx-1 opacity-30">/</span>
      <span :style="{ color: props.loseColor }">{{ props.lose }}L</span>
    </div>
    <div
      v-if="!props.disabledLastMatchPoints"
      class="inline-flex items-center gap-0.5 text-xs font-semibold"
      :style="{ color: deltaColor(props.ptsDelta) }"
    >
      <ArrowUpRight v-if="props.ptsDelta >= 0" :size="13" />
      <ArrowDownRight v-else :size="13" />
      {{ formatDelta(props.ptsDelta) }}
    </div>
  </div>

  <!-- 20: Agent Card -->
  <div
    v-else-if="props.overlayStyle === 'agent_card'"
    class="relative flex w-full max-w-[390px] overflow-hidden rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.5)] backdrop-blur-md tabular-nums"
    :class="borderClass"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="relative z-10 flex flex-1 flex-col justify-between gap-3 px-4 py-3.5">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-9 shrink-0" :class="iconGlow" />
        <div class="leading-tight">
          <div class="text-[16px] font-semibold">{{ props.rank }} · {{ props.rr }} RR</div>
          <div class="text-xs opacity-65" :style="{ color: props.primaryTextColor }">
            {{ latest ? `Last · ${latest.map}` : `ELO ${props.elo}` }}
          </div>
        </div>
      </div>
      <div v-if="latest" class="flex items-center gap-4 text-xs leading-tight">
        <div>
          <div class="opacity-55" :style="{ color: props.primaryTextColor }">Score</div>
          <div
            class="mt-0.5 font-semibold"
            :style="{ color: latest.result === 'Win' ? props.winColor : latest.result === 'Lose' ? props.loseColor : props.textColor }"
          >
            {{ latest.won }}–{{ latest.lost }}
          </div>
        </div>
        <div>
          <div class="opacity-55" :style="{ color: props.primaryTextColor }">K/D/A</div>
          <div class="mt-0.5 font-semibold">{{ latest.kills }}/{{ latest.deaths }}/{{ latest.assists }}</div>
        </div>
        <div>
          <div class="opacity-55" :style="{ color: props.primaryTextColor }">HS%</div>
          <div class="mt-0.5 font-semibold">{{ latestHS }}%</div>
        </div>
        <div v-if="!props.disabledLastMatchPoints && latest.rr != null">
          <div class="opacity-55" :style="{ color: props.primaryTextColor }">RR</div>
          <div class="mt-0.5 font-semibold" :style="{ color: deltaColor(latest.rr) }">
            {{ formatDelta(latest.rr) }}
          </div>
        </div>
      </div>
      <div v-else class="text-xs opacity-60">Waiting for first match</div>
    </div>
    <div v-if="latest" class="relative flex w-[112px] shrink-0 items-center justify-center overflow-hidden">
      <img
        v-if="!agentImgFailed"
        :src="`https://media.valorant-api.com/agents/${latest.agentId.toLowerCase()}/displayicon.png`"
        :alt="latest.agent"
        class="size-full object-cover object-top"
        style="mask-image: linear-gradient(to left, black 55%, transparent 100%)"
        @error="agentImgFailed = true"
      />
      <div v-else class="flex flex-col items-center opacity-60">
        <span class="text-xl font-semibold">{{ latest.agent.slice(0, 2).toUpperCase() }}</span>
        <span class="text-[10px]">{{ latest.agent }}</span>
      </div>
      <span class="absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white/85">
        {{ latest.agent }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.corner-clip {
  clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
}
</style>
