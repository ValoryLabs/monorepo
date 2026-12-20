<script setup lang="ts">
import type { MMRV3Seasonal } from '#shared/api/henrikdev-openapi'
import { ValorantRoleIcon } from '@/components/icons'
import type { CustomPresetStyle } from '@/constants/valorantCustomPresets'
import { demoMatches, tiers, type SessionMatch } from '@/constants/valorantSession'
import { AGENT_ROLE_COLOR, getAgentRole } from '@/utils/agentRoles'
import { capsuleTextPalette, resolveCapsuleColor } from '@/utils/capsuleColor'
import { overlayBackground, progressBackground } from '@/utils/overlayColor'
import { getOverlayCopy, localizeRank, localizeRole, localizeShortRank } from '@/utils/overlayI18n'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Globe } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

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
  capsuleColorMode?: string
  capsuleColor?: string
  agentRoleOverride?: string
  camBarWidth?: number
  cornerPosition?: string
  disabledAccentBar?: boolean
  overlayFont?: string
  overlayLanguage?: string

  disabledBackground?: boolean
  disabledBorder?: boolean
  disabledBlur?: boolean
  disabledShadow?: boolean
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
  seasonal?: MMRV3Seasonal[]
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
  capsuleColorMode: 'static',
  capsuleColor: '#f4f4f6',
  agentRoleOverride: 'auto',
  camBarWidth: 360,
  cornerPosition: 'top_right',
  disabledAccentBar: false,
  overlayFont: 'Geist',
  overlayLanguage: 'auto',
  disabledBackground: false,
  disabledBorder: false,
  disabledBlur: false,
  disabledShadow: false,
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
  seasonal: () => [],
})

const gradId = `spark-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const agentImgFailed = ref(false)
const { locale } = useI18n()
const text = computed(() => getOverlayCopy(props.overlayLanguage, locale.value))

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

const displayRank = computed(() => localizeRank(props.rank, props.overlayLanguage, locale.value))
const displayPeakName = computed(() =>
  localizeRank(props.peakName, props.overlayLanguage, locale.value),
)

const shortRank = computed(() =>
  localizeShortRank(props.rank, props.overlayLanguage, locale.value),
)

const shortNameForTier = (id: number) => {
  const name = tiers[id - 3]
  if (!name) return '—'
  return localizeShortRank(name, props.overlayLanguage, locale.value)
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

// Map Winrate Strip aggregation
const mapWinrateStats = computed(() => {
  const mapCounts = new Map<string, { map: string; wins: number; losses: number }>()
  for (const g of games.value) {
    const key = g.map.trim()
    if (!key) continue
    const entry = mapCounts.get(key) ?? { map: key, wins: 0, losses: 0 }
    if (g.result === 'Win') entry.wins += 1
    else if (g.result === 'Lose') entry.losses += 1
    mapCounts.set(key, entry)
  }
  return Array.from(mapCounts.values())
    .map((entry) => {
      const total = entry.wins + entry.losses
      return {
        ...entry,
        total,
        winrate: total > 0 ? Math.round((entry.wins / total) * 100) : 0,
      }
    })
    .slice(0, 4)
})

// Agent Role Badge aggregation
const defaultAgentByRole: Record<string, { name: string; id: string }> = {
  duelist: { name: 'Jett', id: 'add6443a-41bd-e414-f6ad-e58d267f4e95' },
  controller: { name: 'Omen', id: '8e253930-4c05-31dd-1b6c-968525494517' },
  initiator: { name: 'Sova', id: '320b2a48-4d9b-a075-30f1-1f93a9b638fa' },
  sentinel: { name: 'Sage', id: '569fdd95-4d10-43ab-ca70-79becc718b46' },
}

const primaryAgentInfo = computed(() => {
  const counts = new Map<string, { name: string; agentId: string; role: ReturnType<typeof getAgentRole>; count: number; kills: number; deaths: number; wins: number; losses: number }>()
  for (const g of games.value) {
    const key = g.agent.toLowerCase()
    const entry = counts.get(key) ?? {
      name: g.agent,
      agentId: g.agentId,
      role: getAgentRole(g.agent),
      count: 0,
      kills: 0,
      deaths: 0,
      wins: 0,
      losses: 0,
    }
    entry.count += 1
    entry.kills += g.kills
    entry.deaths += g.deaths
    if (g.result === 'Win') entry.wins += 1
    else if (g.result === 'Lose') entry.losses += 1
    counts.set(key, entry)
  }

  const forcedRole =
    props.agentRoleOverride && props.agentRoleOverride !== 'auto'
      ? (props.agentRoleOverride as ReturnType<typeof getAgentRole>)
      : null

  const pool = forcedRole
    ? Array.from(counts.values()).filter((a) => a.role === forcedRole)
    : Array.from(counts.values())
  const top = pool.sort((a, b) => b.count - a.count)[0]
  const fallbackAgent = forcedRole ? defaultAgentByRole[forcedRole] : null

  const name = top?.name || fallbackAgent?.name || latest.value?.agent || 'Jett'
  const agentId =
    top?.agentId ||
    fallbackAgent?.id ||
    latest.value?.agentId ||
    'add6443a-41bd-e414-f6ad-e58d267f4e95'
  const role = forcedRole ?? getAgentRole(name)
  const kd = top && top.deaths > 0 ? (top.kills / top.deaths).toFixed(2) : top ? `${top.kills}.00` : '—'
  return {
    name,
    agentId,
    role,
    roleLabel: localizeRole(role, props.overlayLanguage, locale.value),
    roleColor: AGENT_ROLE_COLOR[role],
    kd,
    wins: top?.wins ?? props.win,
    losses: top?.losses ?? props.lose,
  }
})

const mapAccentColor = (mapName: string): string => {
  const palette: Record<string, string> = {
    ascent: '#7dd3fc',
    haven: '#fbbf24',
    bind: '#fb923c',
    lotus: '#f472b6',
    split: '#34d399',
    sunset: '#f97316',
    icebox: '#38bdf8',
    pearl: '#818cf8',
    breeze: '#2dd4bf',
    fracture: '#a3e635',
    abyss: '#c084fc',
    corrode: '#facc15',
  }
  return palette[mapName.trim().toLowerCase()] ?? props.progressColor
}

const panelBg = computed(() =>
  props.disabledBackground ? 'transparent' : overlayBackground(props.backgroundColor, 'new'),
)
const borderClass = computed(() =>
  !props.disabledBackground && !props.disabledBorder ? 'border border-white/14' : '',
)
const blurClass = (strength: 'sm' | 'md' | 'xl' = 'md') =>
  props.disabledBlur
    ? ''
    : strength === 'sm'
      ? 'backdrop-blur-sm'
      : strength === 'xl'
        ? 'backdrop-blur-xl'
        : 'backdrop-blur-md'
const shadowClass = (value: string) => (props.disabledShadow ? '' : value)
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
const clampedCamBarWidth = computed(() =>
  Math.min(800, Math.max(240, Number(props.camBarWidth) || 360)),
)
const cornerClipPath = computed(() => {
  switch (props.cornerPosition) {
    case 'top_left':
      return 'polygon(14px 0, 100% 0, 100% 100%, 0 100%, 0 14px)'
    case 'bottom_right':
      return 'polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%)'
    case 'bottom_left':
      return 'polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))'
    case 'none':
      return 'none'
    default:
      return 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)'
  }
})
const textGlow = (color: string) =>
  !props.disabledGlowEffect ? { textShadow: `0 0 12px color-mix(in srgb, ${color} 45%, transparent)` } : {}

const capsuleBg = computed(() =>
  resolveCapsuleColor({
    mode: props.capsuleColorMode,
    staticColor: props.capsuleColor,
    tierId: tierId.value,
    progressColor: props.progressColor,
    winColor: props.winColor,
    loseColor: props.loseColor,
    ptsDelta: props.ptsDelta,
    netSessionRR: netSessionRR.value,
    win: props.win,
    lose: props.lose,
    games: games.value,
    lastMatches: props.lastMatches,
    latestResult: latest.value?.result,
    latestAgent: latest.value?.agent,
  }),
)
const capsulePalette = computed(() => capsuleTextPalette(capsuleBg.value))

// Delta Split left panel background follows the last match RR delta.
const deltaPanelBg = computed(() =>
  props.ptsDelta > 0
    ? props.winColor
    : props.ptsDelta < 0
      ? props.loseColor
      : props.disabledBackground
        ? 'transparent'
        : 'rgba(255, 255, 255, 0.12)',
)
const deltaPanelPalette = computed(() => capsuleTextPalette(deltaPanelBg.value))

// Valorant Act Rank Triangle: upright 7-row lattice (49 faceted triangles).
const actTriCx = 90
const actTriCy = 106.75
const actTriInnerR = 72.75
const actTriRows = 7
const actTriW = 18
const actTriH = 15.588457
const actTriTopY = actTriCy - actTriInnerR

interface ActTriCell {
  outline: string
  facets: [string, string, string]
  glint: string
}

const ptStr = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`

const actTriangleCells: ActTriCell[] = (() => {
  const cells: ActTriCell[] = []
  for (let r = 0; r < actTriRows; r++) {
    const count = 2 * r + 1
    const startX = actTriCx - (r + 1) * (actTriW / 2)
    const y = actTriTopY + r * actTriH
    for (let c = 0; c < count; c++) {
      const x = startX + c * (actTriW / 2)
      const up = c % 2 === 0
      const p1: [number, number] = up ? [x + actTriW / 2, y] : [x, y]
      const p2: [number, number] = up ? [x, y + actTriH] : [x + actTriW, y]
      const p3: [number, number] = up ? [x + actTriW, y + actTriH] : [x + actTriW / 2, y + actTriH]
      const mx = (p1[0] + p2[0] + p3[0]) / 3
      const my = (p1[1] + p2[1] + p3[1]) / 3
      const cPt = ptStr(mx, my)
      cells.push({
        outline: `${ptStr(p1[0], p1[1])} ${ptStr(p2[0], p2[1])} ${ptStr(p3[0], p3[1])}`,
        facets: up
          ? [
              `${ptStr(p1[0], p1[1])} ${ptStr(p2[0], p2[1])} ${cPt}`,
              `${ptStr(p1[0], p1[1])} ${cPt} ${ptStr(p3[0], p3[1])}`,
              `${ptStr(p2[0], p2[1])} ${ptStr(p3[0], p3[1])} ${cPt}`,
            ]
          : [
              `${ptStr(p1[0], p1[1])} ${ptStr(p2[0], p2[1])} ${cPt}`,
              `${ptStr(p1[0], p1[1])} ${cPt} ${ptStr(p3[0], p3[1])}`,
              `${ptStr(p2[0], p2[1])} ${ptStr(p3[0], p3[1])} ${cPt}`,
            ],
        glint: `M ${(mx - 2.1).toFixed(1)},${(my - 0.8).toFixed(1)} L ${mx.toFixed(1)},${(my + 1.8).toFixed(1)} L ${(mx + 2.1).toFixed(1)},${(my - 0.8).toFixed(1)}`,
      })
    }
  }
  return cells
})()

const actTriangleEmptyPalette: [string, string, string] = ['#292d33', '#202328', '#17191d']

const actTrianglePalette = (id: number): [string, string, string] => {
  if (id >= 27) return ['#fff0ad', '#f0cf65', '#c89b32'] // Radiant
  if (id >= 24) return ['#ee4f6c', '#c42b47', '#86192f'] // Immortal
  if (id >= 21) return ['#55e0a8', '#1d9b6f', '#106246'] // Ascendant
  if (id >= 18) return ['#ebb0ff', '#be6ce0', '#833ca3'] // Diamond
  if (id >= 15) return ['#71e4ee', '#2aa8b8', '#196f7d'] // Platinum
  if (id >= 12) return ['#ffec85', '#e4b73d', '#ab7b18'] // Gold
  if (id >= 9) return ['#f0f3f7', '#bcc4ce', '#7c8591'] // Silver
  if (id >= 6) return ['#e3ad7e', '#b57b47', '#7a4d26'] // Bronze
  if (id >= 3) return ['#b4bac2', '#7d848d', '#4f555d'] // Iron
  return ['#7c828c', '#585e68', '#383d45'] // Unranked
}

const currentAct = computed(() => {
  const list = props.seasonal
  if (!list?.length) return null
  const score = (s?: string) => {
    const m = s?.match(/^e(\d+)a(\d+)$/i)
    return m ? Number(m[1]) * 10 + Number(m[2]) : -1
  }
  return list.reduce((best, item) =>
    score(item.season?.short) >= score(best.season?.short) ? item : best,
  )
})

const demoActWinTiers = computed<number[]>(() => {
  const top = tierId.value >= 3 ? tierId.value : 25
  const stepDown = (delta: number) => Math.max(3, top - delta * 3)
  return [
    ...Array<number>(9).fill(top),
    ...Array<number>(7).fill(stepDown(1)),
    ...Array<number>(11).fill(stepDown(2)),
    ...Array<number>(10).fill(stepDown(3)),
    ...Array<number>(12).fill(stepDown(4)),
  ]
})

const actWinTiers = computed<number[]>(() => {
  const wins = currentAct.value?.act_wins
  if (wins?.length) {
    return wins
      .map((w) => Number(w.id) || 0)
      .sort((a, b) => b - a)
      .slice(0, actTriangleCells.length)
  }
  if (currentAct.value?.wins != null) {
    return Array.from(
      { length: Math.min(actTriangleCells.length, currentAct.value.wins) },
      () => tierId.value,
    )
  }
  return props.preview ? demoActWinTiers.value : []
})

const actWinCount = computed(() => currentAct.value?.wins ?? (props.preview ? 75 : 0))

// Official VALORANT Act Rank Border thresholds:
// LVL 1: 9, LVL 2: 25, LVL 3: 50, LVL 4: 75, LVL 5: 100+ competitive wins.
const actBorderLevel = computed(() => {
  const wins = actWinCount.value
  if (wins >= 100) return 5
  if (wins >= 75) return 4
  if (wins >= 50) return 3
  if (wins >= 25) return 2
  if (wins >= 9) return 1
  return 0
})
const actFrameLevel = computed(() => Math.max(1, actBorderLevel.value))
</script>

<template>
  <!-- 01: Chip -->
  <div
    v-if="props.overlayStyle === 'chip'"
    class="inline-flex h-11 items-center gap-2.5 rounded-full pr-4 pl-2 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_6px_20px_rgba(0,0,0,0.4)]')]"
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
    class="relative inline-flex h-[52px] items-center gap-3 pr-6 pl-3.5 tabular-nums"
    :class="[
      !props.disabledBackground && !props.disabledBorder && !props.disabledAccentBar
        ? 'border-l-2'
        : '',
      blurClass('md'),
      shadowClass('shadow-[0_8px_24px_rgba(0,0,0,0.45)]'),
    ]"
    :style="{
      ...rootVars,
      backgroundColor: panelBg,
      borderLeftColor: props.progressColor,
      clipPath: cornerClipPath,
    }"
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
      :style="{
        color: props.seasonWinRate >= 50 ? props.winColor : props.loseColor,
        ...textGlow(props.seasonWinRate >= 50 ? props.winColor : props.loseColor),
      }"
    >
      <span class="size-1.5 rounded-full bg-current" />
      {{ props.seasonWinRate }}%
    </span>
  </div>

  <!-- 03: Vertical Totem -->
  <div
    v-else-if="props.overlayStyle === 'vertical_totem'"
    class="flex w-[112px] flex-col items-center gap-3 rounded-2xl px-3 py-4 text-center tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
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
      <span :style="{ color: props.winColor, ...textGlow(props.winColor) }">{{ props.win }}{{ text.winShort }}</span>
      <span class="opacity-30">/</span>
      <span :style="{ color: props.loseColor, ...textGlow(props.loseColor) }">{{ props.lose }}{{ text.loseShort }}</span>
    </div>
  </div>

  <!-- 04: Pure Type -->
  <div
    v-else-if="props.overlayStyle === 'pure_type'"
    class="inline-flex flex-col gap-1.5 tabular-nums"
    :style="{
      ...rootVars,
      textShadow: props.disabledShadow ? 'none' : '0 2px 12px rgba(0, 0, 0, 0.85)',
    }"
  >
    <div class="flex items-center gap-2">
      <span
        v-if="!props.disabledAccentBar"
        class="h-[2px] w-5"
        :class="shadowClass('shadow-[0_1px_6px_rgba(0,0,0,0.6)]')"
        :style="{ backgroundColor: props.progressColor }"
      />
      <span class="text-[11px] font-medium tracking-[0.14em] opacity-85 uppercase" :style="{ color: props.primaryTextColor }">
        {{ props.riotId }}
      </span>
    </div>
    <div class="flex items-baseline gap-2.5 leading-none">
      <span class="text-[30px] font-semibold tracking-[-0.03em]">{{ displayRank }}</span>
      <span class="text-[15px] font-medium opacity-80">{{ props.rr }} RR</span>
      <span
        v-if="!props.disabledLastMatchPoints"
        class="text-[13px] font-semibold"
        :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
      >
        {{ formatDelta(props.ptsDelta) }}
      </span>
    </div>
    <div v-if="!props.disabledWinLose" class="text-xs font-medium opacity-80" :style="{ color: props.primaryTextColor }">
      {{ props.win }}{{ text.winShort }} {{ props.lose }}{{ text.loseShort }} · {{ props.seasonWinRate }}% {{ text.winrate.toLowerCase() }} · {{ props.elo }} ELO
    </div>
  </div>

  <!-- 05: Pixel Badge -->
  <div
    v-else-if="props.overlayStyle === 'pixel_badge'"
    class="w-[286px] px-3.5 py-2.5 tabular-nums"
    :class="[
      !props.disabledBackground && !props.disabledBorder ? 'border-2 border-white/85' : '',
      blurClass('md'),
      shadowClass('shadow-[4px_4px_0_rgba(0,0,0,0.75)]'),
    ]"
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
            :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
          >
            {{ formatDelta(props.ptsDelta) }} {{ text.rrLast }}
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
            ...textGlow(
              m === 'Win'
                ? props.winColor
                : m === 'Lose'
                  ? props.loseColor
                  : props.primaryTextColor,
            ),
          }"
        >
          {{ m === 'Win' ? text.winShort : m === 'Lose' ? text.loseShort : m === 'Draw' ? text.drawShort : '-' }}
        </span>
      </div>
    </div>
  </div>

  <!-- 06: VCT Lower Third -->
  <div
    v-else-if="props.overlayStyle === 'vct_lower_third'"
    class="relative w-full max-w-[420px] overflow-hidden tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_12px_32px_rgba(0,0,0,0.55)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-stretch">
      <div
        class="flex w-[64px] shrink-0 items-center justify-center px-2"
        :style="{ backgroundColor: props.disabledBackground ? 'transparent' : props.progressColor }"
      >
        <img
          :src="currentRankSrc"
          alt=""
          class="size-11"
          :class="
            props.disabledGlowEffect
              ? shadowClass('drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]')
              : iconGlow
          "
        />
      </div>
      <div class="flex flex-1 items-center justify-between gap-4 px-4 py-2.5">
        <div class="leading-none">
          <div class="text-[11px] font-semibold tracking-[0.14em] opacity-65 uppercase" :style="{ color: props.primaryTextColor }">
            {{ props.riotId }}
          </div>
          <div class="mt-1 text-[22px] font-bold tracking-[0.02em] uppercase">
            {{ displayRank }}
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
              <span :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }">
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
    class="relative w-full max-w-[360px] px-4 py-3 tabular-nums"
    :class="blurClass('sm')"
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
          <div class="text-[15px] font-semibold uppercase">{{ displayRank }}</div>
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
          :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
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
    class="inline-flex h-[60px] items-stretch overflow-hidden rounded-full tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div
      class="flex items-center gap-2.5 pr-4 pl-3 transition-colors duration-300"
      :style="{ backgroundColor: capsuleBg, color: capsulePalette.text }"
    >
      <img
        :src="currentRankSrc"
        alt=""
        class="size-9 shrink-0"
        :class="
          props.disabledGlowEffect
            ? capsulePalette.needsIconShadow
              ? shadowClass('drop-shadow-[0_1px_4px_rgba(0,0,0,0.28)]')
              : ''
            : iconGlow
        "
      />
      <div class="leading-none">
        <div
          class="text-[11px] font-medium tracking-[0.04em] uppercase"
          :style="{ color: capsulePalette.muted }"
        >
          {{ shortRank }}
        </div>
        <div class="mt-0.5 text-[17px] font-semibold">{{ props.rr }} RR</div>
      </div>
    </div>
    <div v-if="!props.disabledWinLose || !props.disabledLastMatchPoints" class="flex items-center gap-4 px-5">
      <div v-if="!props.disabledWinLose" class="leading-none">
        <div class="text-[10px] tracking-[0.08em] opacity-60 uppercase" :style="{ color: props.primaryTextColor }">
          {{ text.session }}
        </div>
        <div class="mt-1 text-sm font-semibold">
          <span :style="{ color: props.winColor, ...textGlow(props.winColor) }">{{ props.win }}{{ text.winShort }}</span>
          <span class="mx-1 opacity-30">·</span>
          <span :style="{ color: props.loseColor, ...textGlow(props.loseColor) }">{{ props.lose }}{{ text.loseShort }}</span>
        </div>
      </div>
      <span v-if="!props.disabledWinLose && !props.disabledLastMatchPoints" class="h-6 w-px bg-white/12" />
      <div v-if="!props.disabledLastMatchPoints" class="leading-none">
        <div class="text-[10px] tracking-[0.08em] opacity-60 uppercase" :style="{ color: props.primaryTextColor }">
          {{ text.last }}
        </div>
        <div
          class="mt-1 text-sm font-semibold"
          :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
        >
          {{ formatDelta(props.ptsDelta) }}
        </div>
      </div>
    </div>
  </div>

  <!-- 09: Broadcast Ticker -->
  <div
    v-else-if="props.overlayStyle === 'broadcast_ticker'"
    class="flex w-full max-w-[560px] items-center justify-between gap-2 overflow-hidden rounded-xl px-3.5 py-2 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_8px_24px_rgba(0,0,0,0.45)]')]"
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
        <div class="text-[10px] opacity-60" :style="{ color: props.primaryTextColor }">{{ text.winShort }} / {{ text.loseShort }}</div>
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
      <div
        class="text-[13px] font-semibold"
        :style="{ color: deltaColor(netSessionRR), ...textGlow(deltaColor(netSessionRR)) }"
      >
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
    class="w-full max-w-[450px] rounded-xl p-3 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-8 shrink-0" :class="iconGlow" />
        <div class="leading-none">
          <span class="text-[15px] font-semibold">{{ displayRank }}</span>
          <span class="ml-2 text-xs opacity-65" :style="{ color: props.primaryTextColor }">{{ props.rr }} RR</span>
        </div>
      </div>
      <div
        v-if="!props.disabledWinLose"
        class="text-xs font-semibold"
        :style="{ color: deltaColor(netSessionRR), ...textGlow(deltaColor(netSessionRR)) }"
      >
        {{ props.win }}{{ text.winShort }} {{ props.lose }}{{ text.loseShort }} · {{ formatDelta(netSessionRR) }} RR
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
            ...textGlow(
              m.result === 'Win'
                ? props.winColor
                : m.result === 'Lose'
                  ? props.loseColor
                  : props.textColor,
            ),
          }"
        >
          {{ m.won }}–{{ m.lost }}
        </span>
      </div>
    </div>
    <div v-else class="mt-2.5 border-t border-white/10 pt-2 text-center text-xs opacity-60">
      {{ text.waiting }}
    </div>
  </div>

  <!-- 11: Radial Gauge -->
  <div
    v-else-if="props.overlayStyle === 'radial_gauge'"
    class="inline-flex items-center gap-4 rounded-2xl py-3 pr-5 pl-3 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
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
      <span class="text-[20px] font-semibold tracking-[-0.02em]">{{ displayRank }}</span>
      <div class="mt-1 flex items-center gap-2.5 text-xs font-medium">
        <span>{{ props.rr }} / 100 RR</span>
        <template v-if="!props.disabledLastMatchPoints">
          <span class="opacity-30">·</span>
          <span :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }">
            {{ formatDelta(props.ptsDelta) }}
          </span>
        </template>
      </div>
    </div>
  </div>

  <!-- 12: Road to Next Tier -->
  <div
    v-else-if="props.overlayStyle === 'road_to_next_tier'"
    class="w-full max-w-[390px] rounded-2xl p-4 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-baseline justify-between text-xs">
      <span class="font-medium opacity-70" :style="{ color: props.primaryTextColor }">
        {{ nextTierId ? `${text.next}: ${shortNameForTier(nextTierId)}` : text.topTier }}
      </span>
      <span class="font-semibold">
        {{ nextTierId ? text.rrLeft(rrLeft) : `${props.rr} RR` }}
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
    class="w-full max-w-[370px] rounded-2xl p-4 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-10 shrink-0" :class="iconGlow" />
        <div class="leading-none">
          <div class="text-xs opacity-65" :style="{ color: props.primaryTextColor }">{{ displayRank }}</div>
          <div class="mt-1 text-[20px] font-semibold">{{ props.rr }} RR</div>
        </div>
      </div>
      <div class="text-right leading-none">
        <div
          class="inline-flex items-center gap-0.5 text-xs font-semibold"
          :style="{ color: deltaColor(netSessionRR), ...textGlow(deltaColor(netSessionRR)) }"
        >
          <ArrowUpRight v-if="sparkPositive" :size="13" />
          <ArrowDownRight v-else :size="13" />
          {{ formatDelta(netSessionRR) }}
        </div>
        <div class="mt-1 text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">
          {{ text.games(sparkSeries.length) }}
        </div>
      </div>
    </div>
    <div class="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-2.5">
      <div class="text-[11px] leading-tight opacity-70" :style="{ color: props.primaryTextColor }">
        <div>ELO {{ props.elo }}</div>
        <div v-if="!props.disabledWinLose" class="mt-0.5">{{ props.win }}{{ text.winShort }} · {{ props.lose }}{{ text.loseShort }}</div>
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
    class="grid w-full max-w-[360px] grid-cols-[96px_1fr] overflow-hidden rounded-2xl tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex flex-col items-center justify-center gap-1.5 border-r border-white/10 bg-white/[0.03] px-3 py-4 text-center">
      <img :src="currentRankSrc" alt="" class="size-12 shrink-0" :class="iconGlow" />
      <span class="text-[11px] font-medium opacity-75" :style="{ color: props.primaryTextColor }">{{ shortRank }}</span>
    </div>
    <div class="grid grid-cols-2">
      <div class="border-r border-b border-white/10 px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">{{ text.rating }}</div>
        <div class="mt-0.5 text-[20px] leading-tight font-semibold">
          {{ props.rr }} <span class="text-xs font-normal opacity-60">RR</span>
        </div>
      </div>
      <div class="border-b border-white/10 px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">{{ text.last }}</div>
        <div
          class="mt-0.5 text-[20px] leading-tight font-semibold"
          :style="{
            color: props.disabledLastMatchPoints ? props.textColor : deltaColor(props.ptsDelta),
            ...textGlow(
              props.disabledLastMatchPoints ? props.textColor : deltaColor(props.ptsDelta),
            ),
          }"
        >
          {{ props.disabledLastMatchPoints ? `${props.elo}` : formatDelta(props.ptsDelta) }}
        </div>
      </div>
      <div class="border-r border-white/10 px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">{{ text.session }}</div>
        <div class="mt-0.5 text-[15px] font-semibold">
          {{ props.disabledWinLose ? `${props.elo} ELO` : `${props.win}${text.winShort} · ${props.lose}${text.loseShort}` }}
        </div>
      </div>
      <div class="px-3.5 py-2.5">
        <div class="text-[10px] opacity-55" :style="{ color: props.primaryTextColor }">{{ text.winrate }}</div>
        <div class="mt-0.5 text-[15px] font-semibold">{{ props.seasonWinRate }}%</div>
      </div>
    </div>
  </div>

  <!-- 15: Peak vs Now -->
  <div
    v-else-if="props.overlayStyle === 'peak_vs_now'"
    class="w-full max-w-[370px] rounded-2xl px-4 py-3.5 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_10px_28px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5 opacity-80">
        <img
          v-if="!props.disabledPeakRankIcon"
          :src="peakRankSrc"
          alt=""
          class="size-10 shrink-0"
          :class="iconGlow"
        />
        <div class="leading-tight">
          <div class="text-[10px] font-medium opacity-60" :style="{ color: props.primaryTextColor }">{{ text.peak }}</div>
          <div class="text-sm font-semibold">{{ displayPeakName }}</div>
          <div v-if="!props.disabledPeakRR" class="text-[11px] opacity-65" :style="{ color: props.primaryTextColor }">
            {{ props.peakRR }} RR
          </div>
        </div>
      </div>
      <ArrowRight :size="16" class="shrink-0 opacity-35" />
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-11 shrink-0" :class="iconGlow" />
        <div class="leading-tight">
          <div class="text-[10px] font-medium opacity-60" :style="{ color: props.primaryTextColor }">{{ text.now }}</div>
          <div class="text-[15px] font-semibold">{{ displayRank }}</div>
          <div
            class="text-[11px]"
            :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
          >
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
        {{ text.leaderboard }} #{{ props.leaderboardPlace }}
      </span>
      <span v-else>ELO {{ props.elo }}</span>
      <span v-if="!props.disabledWinLose">{{ props.win }}{{ text.winShort }} {{ props.lose }}{{ text.loseShort }} ({{ props.seasonWinRate }}%)</span>
    </div>
  </div>

  <!-- 17: Frost Glass -->
  <div
    v-else-if="props.overlayStyle === 'frost_glass'"
    class="w-full max-w-[340px] rounded-2xl px-4 py-3.5 tabular-nums"
    :class="[
      !props.disabledBackground && !props.disabledBorder ? 'border border-white/22' : '',
      blurClass('xl'),
      shadowClass('shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_32px_rgba(0,0,0,0.28)]'),
    ]"
    :style="{
      ...rootVars,
      backgroundColor: props.disabledBackground
        ? 'transparent'
        : `color-mix(in srgb, ${props.backgroundColor} 18%, rgba(255, 255, 255, 0.09))`,
    }"
  >
    <div class="flex items-center gap-3.5">
      <img
        :src="currentRankSrc"
        alt=""
        class="size-12 shrink-0"
        :class="
          props.disabledGlowEffect
            ? shadowClass('drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]')
            : iconGlow
        "
      />
      <div class="min-w-0 flex-1 leading-tight">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-[18px] font-semibold tracking-[-0.02em]">{{ displayRank }}</span>
          <span
            v-if="!props.disabledLastMatchPoints"
            class="text-xs font-semibold"
            :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
          >
            {{ formatDelta(props.ptsDelta) }}
          </span>
        </div>
        <div class="mt-0.5 text-xs opacity-80" :style="{ color: props.primaryTextColor }">
          {{ props.rr }} RR<template v-if="!props.disabledWinLose"> · {{ props.win }}{{ text.winShort }} {{ props.lose }}{{ text.loseShort }} · {{ props.seasonWinRate }}%</template>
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
    class="flex h-11 items-center justify-between gap-3 px-3.5 whitespace-nowrap tabular-nums"
    :class="[
      !props.disabledBackground && !props.disabledBorder ? 'border-t-2' : '',
      blurClass('md'),
      shadowClass('shadow-[0_8px_24px_rgba(0,0,0,0.45)]'),
    ]"
    :style="{
      ...rootVars,
      width: `${clampedCamBarWidth}px`,
      backgroundColor: panelBg,
      borderTopColor: props.progressColor,
    }"
  >
    <div class="flex items-center gap-2">
      <img :src="currentRankSrc" alt="" class="size-7 shrink-0" :class="iconGlow" />
      <span class="text-[13px] font-semibold">{{ shortRank }}</span>
      <span class="text-xs opacity-65" :style="{ color: props.primaryTextColor }">{{ props.rr }} RR</span>
    </div>
    <div v-if="!props.disabledWinLose" class="text-xs font-medium">
      <span :style="{ color: props.winColor, ...textGlow(props.winColor) }">{{ props.win }}{{ text.winShort }}</span>
      <span class="mx-1 opacity-30">/</span>
      <span :style="{ color: props.loseColor, ...textGlow(props.loseColor) }">{{ props.lose }}{{ text.loseShort }}</span>
    </div>
    <div
      v-if="!props.disabledLastMatchPoints"
      class="inline-flex items-center gap-0.5 text-xs font-semibold"
      :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
    >
      <ArrowUpRight v-if="props.ptsDelta >= 0" :size="13" />
      <ArrowDownRight v-else :size="13" />
      {{ formatDelta(props.ptsDelta) }}
    </div>
  </div>

  <!-- 20: Agent Card -->
  <div
    v-else-if="props.overlayStyle === 'agent_card'"
    class="relative flex w-full max-w-[390px] overflow-hidden rounded-2xl tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_12px_30px_rgba(0,0,0,0.5)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div class="relative z-10 flex flex-1 flex-col justify-between gap-3 px-4 py-3.5">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-9 shrink-0" :class="iconGlow" />
        <div class="leading-tight">
          <div class="text-[16px] font-semibold">{{ displayRank }} · {{ props.rr }} RR</div>
          <div class="text-xs opacity-65" :style="{ color: props.primaryTextColor }">
            {{ latest ? `${text.last} · ${latest.map}` : `ELO ${props.elo}` }}
          </div>
        </div>
      </div>
      <div v-if="latest" class="flex items-center gap-4 text-xs leading-tight">
        <div>
          <div class="opacity-55" :style="{ color: props.primaryTextColor }">{{ text.score }}</div>
          <div
            class="mt-0.5 font-semibold"
            :style="{
              color: latest.result === 'Win' ? props.winColor : latest.result === 'Lose' ? props.loseColor : props.textColor,
              ...textGlow(latest.result === 'Win' ? props.winColor : latest.result === 'Lose' ? props.loseColor : props.textColor),
            }"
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
          <div
            class="mt-0.5 font-semibold"
            :style="{ color: deltaColor(latest.rr), ...textGlow(deltaColor(latest.rr)) }"
          >
            {{ formatDelta(latest.rr) }}
          </div>
        </div>
      </div>
      <div v-else class="text-xs opacity-60">{{ text.waiting }}</div>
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

  <!-- 21: Delta Split -->
  <div
    v-else-if="props.overlayStyle === 'delta_split'"
    class="inline-flex h-[108px] items-stretch overflow-hidden rounded-2xl tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_12px_30px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <div
      class="flex min-w-[216px] items-center justify-center gap-2 px-7 transition-colors duration-300"
      :style="{ backgroundColor: deltaPanelBg, color: deltaPanelPalette.text }"
    >
      <span class="text-[64px] leading-none font-bold tracking-[-0.04em]">
        {{ formatDelta(props.ptsDelta) }}
      </span>
      <span
        class="self-end mb-[26px] text-[15px] leading-none font-semibold tracking-[0.04em] uppercase"
        :style="{ color: deltaPanelPalette.muted }"
      >
        RR
      </span>
    </div>
    <div class="flex min-w-[124px] shrink-0 flex-col items-center justify-center gap-1.5 px-4 py-3 text-center">
      <img :src="currentRankSrc" alt="" class="size-10 shrink-0" :class="iconGlow" />
      <div class="text-[12px] leading-none font-bold tracking-[0.04em] uppercase whitespace-nowrap">
        {{ displayRank }}
      </div>
      <div class="text-[15px] leading-none font-bold">
        {{ props.rr }}<span class="ml-0.5 text-[11px] font-medium opacity-60" :style="{ color: props.primaryTextColor }">RR</span>
      </div>
    </div>
  </div>

  <!-- 22: Act Triangle -->
  <div
    v-else-if="props.overlayStyle === 'act_triangle'"
    class="inline-flex min-w-[348px] items-center gap-5 rounded-2xl px-4 py-3 tabular-nums"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_12px_30px_rgba(0,0,0,0.45)]')]"
    :style="{ ...rootVars, backgroundColor: panelBg }"
  >
    <svg viewBox="-18 -8 216 196" class="h-[122px] w-[134px] shrink-0" aria-hidden="true">
      <!-- Outer metallic Act Rank Border (evolves across LVL 1–5 by act wins) -->
      <g
        v-for="angle in [0, 120, 240]"
        :key="angle"
        :transform="`rotate(${angle} ${actTriCx} ${actTriCy})`"
      >
        <!-- LVL 1 (0–24 wins, unlocked at 9): clean beveled frame -->
        <template v-if="actFrameLevel === 1">
          <polygon
            points="12.5,151.5 23.8,145 156.2,145 167.5,151.5"
            fill="#9ca2a8"
            stroke="#15171b"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <polygon
            points="18,148.5 23.8,145 156.2,145 162,148.5"
            fill="#5e646c"
            opacity="0.7"
          />
        </template>

        <!-- LVL 2 (25–49 wins): beveled frame + small center facet + side accent ticks -->
        <template v-else-if="actFrameLevel === 2">
          <polygon
            points="10,153 23.8,145 156.2,145 170,153"
            fill="#b4bac0"
            stroke="#15171b"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <polygon
            points="16,149.4 23.8,145 156.2,145 164,149.4"
            fill="#697078"
            opacity="0.7"
          />
          <polygon
            points="54,153 90,160.5 126,153"
            fill="#838990"
            stroke="#15171b"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
          <polygon points="90,160.5 126,153 90,153" fill="#5e646c" opacity="0.6" />
          <line x1="82" y1="165" x2="98" y2="165" stroke="#e4e7eb" stroke-width="1.5" stroke-linecap="round" />
        </template>

        <!-- LVL 3 (50–74 wins): heavy faceted armor plates + arched wire brackets -->
        <template v-else-if="actFrameLevel === 3">
          <!-- Open white wire bracket -->
          <path
            d="M 60,158 L 68,167.5 L 112,167.5 L 120,158"
            fill="none"
            stroke="#e7eaee"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <!-- Left faceted armor plate -->
          <polygon
            points="7,155 23.8,145 90,145 90,160.5 42,160.5"
            fill="#a7adb4"
            stroke="#15171b"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <polygon points="7,155 23.8,145 58,153.5 42,160.5" fill="#d5dae0" />
          <!-- Right faceted armor plate -->
          <polygon
            points="173,155 156.2,145 90,145 90,160.5 138,160.5"
            fill="#7a8088"
            stroke="#15171b"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <polygon points="173,155 156.2,145 122,153.5 138,160.5" fill="#9ea4ab" />
          <!-- Inner bevel strip -->
          <line x1="26" y1="149.5" x2="154" y2="149.5" stroke="#15171b" stroke-width="0.9" opacity="0.55" />
        </template>

        <!-- LVL 4 (75–99 wins): mitered rails + solid white brackets + corner finials -->
        <template v-else-if="actFrameLevel === 4">
          <polygon
            points="13.4,151 23.8,145 156.2,145 166.6,151"
            fill="#969ca2"
            stroke="#15171b"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <line x1="26" y1="156.5" x2="54" y2="156.5" stroke="#e4e7eb" stroke-width="1.3" stroke-linecap="round" />
          <line x1="126" y1="156.5" x2="154" y2="156.5" stroke="#e4e7eb" stroke-width="1.3" stroke-linecap="round" />
          <path
            d="M 59,145 L 68,162 L 112,162 L 121,145 L 114.5,145 L 107.5,155.2 L 72.5,155.2 L 65.5,145 Z"
            fill="#e7eaee"
            stroke="#15171b"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <g transform="translate(90, 9.5)">
            <path
              d="M 0,-7.2 L 6.2,1 Q 7.1,2.5 5.2,3.1 L 1.4,3.1 L 1.4,5.1 L -1.4,5.1 L -1.4,3.1 L -5.2,3.1 Q -7.1,2.5 -6.2,1 Z"
              fill="none"
              stroke="#e7eaee"
              stroke-width="1.3"
              stroke-linejoin="round"
            />
            <circle cx="0" cy="-0.4" r="1" fill="#e7eaee" />
            <line x1="-2.2" y1="7" x2="2.2" y2="7" stroke="#e7eaee" stroke-width="1.15" stroke-linecap="round" />
          </g>
        </template>

        <!-- LVL 5 (100+ wins): flared armored wings + segmented white plates + clasp -->
        <template v-else>
          <!-- Flared dark backing rail -->
          <polygon
            points="0,159 23.8,145 156.2,145 180,159"
            fill="#1f2328"
            stroke="#111317"
            stroke-width="1.4"
            stroke-linejoin="round"
          />
          <!-- Left & right angled silver wing plates -->
          <polygon
            points="2,158.5 23.8,145 78,145 74,158.5"
            fill="#cfd4da"
            stroke="#14161a"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
          <polygon
            points="178,158.5 156.2,145 102,145 106,158.5"
            fill="#a4abb3"
            stroke="#14161a"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
          <!-- Segmented dark cutouts inside wings -->
          <polygon points="28,148.5 52,148.5 48,154 24,154" fill="#17191d" />
          <polygon points="152,148.5 128,148.5 132,154 156,154" fill="#17191d" />
          <!-- Center clasp & twin white bars -->
          <path
            d="M 71,158.5 L 77,165 L 103,165 L 109,158.5 L 103,158.5 L 99,161.5 L 81,161.5 L 77,158.5 Z"
            fill="#e7eaee"
            stroke="#14161a"
            stroke-width="1.1"
            stroke-linejoin="round"
          />
          <rect x="85" y="145.5" width="3" height="10" rx="0.8" fill="#f2f5f8" stroke="#14161a" stroke-width="0.9" />
          <rect x="92" y="145.5" width="3" height="10" rx="0.8" fill="#f2f5f8" stroke="#14161a" stroke-width="0.9" />
        </template>
      </g>

      <!-- Dark inner recess triangle -->
      <polygon
        points="90,30.3 23.8,145 156.2,145"
        fill="#17191d"
        stroke="#52575e"
        stroke-width="1.2"
        stroke-linejoin="round"
      />

      <!-- 49 faceted win triangles (7 rows, highest ranks at apex) -->
      <g v-for="(cell, i) in actTriangleCells" :key="i">
        <polygon
          :points="cell.facets[0]"
          :fill="i < actWinTiers.length ? actTrianglePalette(actWinTiers[i]!)[0] : actTriangleEmptyPalette[0]"
        />
        <polygon
          :points="cell.facets[1]"
          :fill="i < actWinTiers.length ? actTrianglePalette(actWinTiers[i]!)[1] : actTriangleEmptyPalette[1]"
        />
        <polygon
          :points="cell.facets[2]"
          :fill="i < actWinTiers.length ? actTrianglePalette(actWinTiers[i]!)[2] : actTriangleEmptyPalette[2]"
        />
        <polygon
          :points="cell.outline"
          fill="none"
          stroke="#15171b"
          stroke-width="0.95"
          stroke-linejoin="round"
        />
        <path
          v-if="i < actWinTiers.length && actWinTiers[i]! >= 27"
          :d="cell.glint"
          fill="none"
          stroke="#fffbe0"
          stroke-width="1.15"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </svg>
    <div class="flex min-w-0 flex-col gap-2 leading-none">
      <div class="flex items-center gap-2.5">
        <img :src="currentRankSrc" alt="" class="size-8 shrink-0" :class="iconGlow" />
        <span class="text-[18px] font-bold tracking-[0.02em] uppercase whitespace-nowrap">
          {{ displayRank }}
        </span>
      </div>
      <div class="flex items-baseline gap-1.5">
        <span class="text-[28px] font-bold tracking-[-0.02em]">{{ props.rr }}</span>
        <span class="text-[12px] font-semibold opacity-60" :style="{ color: props.primaryTextColor }">
          RR
        </span>
        <span
          v-if="!props.disabledLastMatchPoints"
          class="ml-1 text-[15px] font-semibold"
          :style="{ color: deltaColor(props.ptsDelta), ...textGlow(deltaColor(props.ptsDelta)) }"
        >
          {{ formatDelta(props.ptsDelta) }}
        </span>
      </div>
      <div class="text-[12px] font-medium opacity-70" :style="{ color: props.primaryTextColor }">
        {{ text.actWins(actWinCount) }}<template v-if="actBorderLevel > 0"> · LVL {{ actBorderLevel }}</template>
      </div>
    </div>
  </div>

  <!-- 19. Map Winrate Strip -->
  <div
    v-else-if="props.overlayStyle === 'map_winrate_strip'"
    class="inline-flex items-center gap-3 rounded-[14px] px-4 py-3"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_14px_34px_rgba(0,0,0,0.4)]')]"
    :style="[rootVars, { background: panelBg }]"
  >
    <div class="flex shrink-0 items-center gap-2.5 border-r border-white/10 pr-3.5">
      <img :src="currentRankSrc" alt="" class="size-9 shrink-0" :class="iconGlow" />
      <div class="flex flex-col leading-none">
        <span class="text-[13px] font-bold uppercase tracking-[0.04em] whitespace-nowrap">
          {{ displayRank }}
        </span>
        <span class="mt-1 text-[16px] font-bold tabular-nums">
          {{ props.rr }}
          <span class="text-[10px] font-semibold opacity-60" :style="{ color: props.primaryTextColor }">RR</span>
        </span>
      </div>
    </div>
    <div v-if="mapWinrateStats.length" class="flex items-center gap-2.5">
      <div
        v-for="item in mapWinrateStats"
        :key="item.map"
        class="flex min-w-[78px] flex-col gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-2"
      >
        <div class="flex items-center justify-between gap-2 leading-none">
          <span class="text-[11px] font-bold uppercase tracking-[0.04em]">
            {{ item.map }}
          </span>
          <span
            class="text-[11px] font-bold tabular-nums"
            :style="{ color: item.winrate >= 50 ? props.winColor : props.loseColor }"
          >
            {{ item.winrate }}%
          </span>
        </div>
        <div class="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            class="h-full rounded-full"
            :style="{
              width: `${item.winrate}%`,
              backgroundColor: mapAccentColor(item.map),
            }"
          />
        </div>
        <span class="text-[10px] font-medium tabular-nums opacity-65" :style="{ color: props.primaryTextColor }">
          {{ item.wins }}W – {{ item.losses }}L
        </span>
      </div>
    </div>
    <div v-else class="px-2 text-[12px] opacity-65" :style="{ color: props.primaryTextColor }">
      {{ text.waiting }}
    </div>
  </div>

  <!-- 20. Agent Role Badge -->
  <div
    v-else-if="props.overlayStyle === 'agent_role_badge'"
    class="inline-flex items-center gap-3.5 rounded-[14px] px-4 py-3"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_14px_34px_rgba(0,0,0,0.42)]')]"
    :style="[rootVars, { background: panelBg }]"
  >
    <div
      class="relative grid size-13 shrink-0 place-items-center overflow-hidden rounded-xl border"
      :style="{
        borderColor: `${primaryAgentInfo.roleColor}66`,
        backgroundColor: `${primaryAgentInfo.roleColor}18`,
      }"
    >
      <img
        v-if="!agentImgFailed"
        :src="`https://media.valorant-api.com/agents/${primaryAgentInfo.agentId.toLowerCase()}/displayicon.png`"
        :alt="primaryAgentInfo.name"
        class="size-full object-cover"
        @error="agentImgFailed = true"
      />
      <span v-else class="text-sm font-bold uppercase">{{ primaryAgentInfo.name.slice(0, 2) }}</span>
    </div>
    <div class="flex min-w-0 flex-col gap-1 leading-none">
      <div class="flex items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]"
          :style="{
            backgroundColor: `${primaryAgentInfo.roleColor}26`,
            color: primaryAgentInfo.roleColor,
          }"
        >
          <ValorantRoleIcon :role="primaryAgentInfo.role" class="size-3 shrink-0" />
          {{ primaryAgentInfo.roleLabel }}
        </span>
        <span class="text-[12px] font-semibold opacity-75" :style="{ color: props.primaryTextColor }">
          {{ primaryAgentInfo.name }}
        </span>
      </div>
      <div class="flex items-baseline gap-2.5">
        <span class="text-[20px] font-bold tracking-[-0.02em] whitespace-nowrap">
          {{ displayRank }}
        </span>
        <span class="text-[14px] font-semibold tabular-nums" :style="{ color: props.progressColor }">
          {{ props.rr }} RR
        </span>
      </div>
      <div class="flex items-center gap-3 text-[11px] font-medium tabular-nums" :style="{ color: props.primaryTextColor }">
        <span>K/D <b class="text-[var(--c-text)]">{{ primaryAgentInfo.kd }}</b></span>
        <span v-if="!props.disabledWinLose">
          <b :style="{ color: props.winColor }">{{ primaryAgentInfo.wins }}W</b>
          <span class="mx-1 opacity-40">/</span>
          <b :style="{ color: props.loseColor }">{{ primaryAgentInfo.losses }}L</b>
        </span>
      </div>
    </div>
  </div>

  <!-- 21. Dual-Team Scoreboard Ribbon -->
  <div
    v-else-if="props.overlayStyle === 'dual_team_scoreboard'"
    class="inline-flex items-center gap-2 rounded-[14px] px-3.5 py-2.5"
    :class="[borderClass, blurClass('md'), shadowClass('shadow-[0_14px_34px_rgba(0,0,0,0.42)]')]"
    :style="[rootVars, { background: panelBg }]"
  >
    <div class="flex shrink-0 items-center gap-2 border-r border-white/10 pr-3">
      <img :src="currentRankSrc" alt="" class="size-8 shrink-0" :class="iconGlow" />
      <div class="flex flex-col leading-none">
        <span class="text-[11px] font-bold uppercase tracking-[0.06em] whitespace-nowrap" :style="{ color: props.primaryTextColor }">
          {{ localizeShortRank(props.rank, props.overlayLanguage, locale) }}
        </span>
        <span class="mt-0.5 text-[16px] font-bold tabular-nums">{{ props.rr }}</span>
      </div>
    </div>
    <div v-if="scorestripMatches.length" class="flex items-center gap-1.5">
      <div
        v-for="m in scorestripMatches"
        :key="m.id"
        class="relative flex min-w-[78px] flex-col gap-1 overflow-hidden rounded-lg bg-white/[0.04] px-2.5 py-1.5"
      >
        <span
          class="absolute inset-y-0 left-0 w-[3px]"
          :style="{
            backgroundColor:
              m.result === 'Win' ? props.winColor : m.result === 'Lose' ? props.loseColor : props.primaryTextColor,
          }"
        />
        <div class="flex items-center justify-between gap-2 pl-1 text-[10px] leading-none">
          <span class="font-bold uppercase tracking-[0.05em] opacity-80" :style="{ color: mapAccentColor(m.map) }">
            {{ m.map.slice(0, 3) }}
          </span>
          <span
            v-if="m.rr !== undefined"
            class="font-bold tabular-nums"
            :style="{ color: deltaColor(m.rr) }"
          >
            {{ formatDelta(m.rr) }}
          </span>
        </div>
        <div class="flex items-baseline justify-center gap-1 pl-1 font-mono text-[14px] font-bold leading-none tabular-nums">
          <span :style="{ color: m.result === 'Win' ? props.winColor : undefined }">{{ m.won }}</span>
          <span class="text-[11px] opacity-35">:</span>
          <span :style="{ color: m.result === 'Lose' ? props.loseColor : undefined }">{{ m.lost }}</span>
        </div>
      </div>
    </div>
    <div v-else class="px-2 text-[12px] opacity-65" :style="{ color: props.primaryTextColor }">
      {{ text.waiting }}
    </div>
  </div>
</template>

<style scoped></style>
