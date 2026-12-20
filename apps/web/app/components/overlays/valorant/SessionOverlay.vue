<script setup lang="ts">
import {
  demoMatches,
  tickerFields,
  tiers,
  type SessionMatch,
  type SessionStyle,
} from '@/constants/valorantSession'
import { overlayBackground, progressBackground } from '@/utils/overlayColor'
import { getOverlayCopy, localizeRank } from '@/utils/overlayI18n'
import { TrendingUp, Trophy } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import AgentPortrait from './AgentPortrait.vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    overlayStyle: SessionStyle
    matches?: SessionMatch[]
    preview?: boolean
    rankIcon: number
    rank: string
    rr: number
    goalTier: number
    tickerMask: number
    overlayFont: string
    overlayLanguage?: string
    backgroundColor: string
    textColor: string
    primaryTextColor: string
    winColor: string
    loseColor: string
    progressColor: string
    progressBgColor: string
    disabledBackground?: boolean
    disabledGlowEffect?: boolean
    disabledBorder?: boolean
    disabledBlur?: boolean
    disabledWinLose?: boolean
    disabledProgress?: boolean
    disabledLastMatchPoints?: boolean
    disabledSlotUnderline?: boolean
  }>(),
  { matches: () => [], overlayLanguage: 'auto' },
)

const { locale } = useI18n()
const text = computed(() => getOverlayCopy(props.overlayLanguage, locale.value))
const displayRank = computed(() => localizeRank(props.rank, props.overlayLanguage, locale.value))
const displayGoalRank = computed(() =>
  localizeRank(tiers[props.goalTier - 3], props.overlayLanguage, locale.value),
)
const resultLabel = (result: SessionMatch['result']) =>
  result === 'Win' ? text.value.win : result === 'Lose' ? text.value.lose : text.value.drawShort

const games = computed(() => (props.preview && !props.matches.length ? demoMatches : props.matches))
const latest = computed(() => games.value[0])
const rankImage = computed(
  () => '/ranks/' + (props.rankIcon >= 3 ? props.rankIcon : 'Unranked') + '.webp',
)
const remaining = computed(() => Math.max(0, props.goalTier - props.rankIcon))
const progress = computed(() => {
  if (props.rankIcon < 3) return 0
  if (!remaining.value) return 100
  return Math.min(100, Math.max(0, props.rr)) / remaining.value
})
const sum = (field: 'kills' | 'deaths' | 'headshots' | 'hits') =>
  games.value.reduce((n, g) => n + g[field], 0)
const kd = (kills: number, deaths: number) => (kills / Math.max(1, deaths)).toFixed(2)
const hs = (heads: number, hits: number) => (hits ? Math.round((heads * 100) / hits) + '%' : '—')
const score = (n?: number | null) => (n == null ? '—' : Math.round(n))
const delta = (n?: number) => (n == null ? '— RR' : (n > 0 ? '+' : '') + n + ' RR')
const tone = (n?: number) => (n ? (n > 0 ? 'positive' : 'negative') : '')
const outcome = (g: SessionMatch) =>
  g.result === 'Draw' ? '' : g.result === 'Win' ? 'positive' : 'negative'
const average = computed(() => {
  const values = games.value.flatMap((g) => (g.performance == null ? [] : [g.performance]))
  return values.length ? score(values.reduce((a, b) => a + b, 0) / values.length) : '—'
})
const totalRR = computed(() =>
  games.value.some((g) => g.rr == null)
    ? undefined
    : games.value.reduce((n, g) => n + (g.rr ?? 0), 0),
)
const wins = computed(() => games.value.filter((g) => g.result === 'Win').length)
const losses = computed(() => games.value.filter((g) => g.result === 'Lose').length)
const fields = computed(() => {
  const labels = [text.value.rank, 'W / L', 'K/D', text.value.performance, 'HS%']
  const values = [
    displayRank.value,
    wins.value + ' – ' + losses.value,
    latest.value ? kd(sum('kills'), sum('deaths')) : '—',
    average.value,
    hs(sum('headshots'), sum('hits')),
  ]
  return tickerFields
    .map((field, i) => ({ ...field, label: labels[i]!, value: values[i] }))
    .filter((field) =>
      props.overlayStyle === 'ticker' ? props.tickerMask & field.bit : field.bit >= 4,
    )
})
const slots = computed(() => {
  const recent = games.value.slice(0, 10).reverse()
  return Array.from({ length: 10 }, (_, i) => recent[i])
})
const page = ref(0)
const pages = computed(() => Math.ceil(games.value.length / 5))
const history = computed(() => games.value.slice(page.value * 5, page.value * 5 + 5))
watchEffect((cleanup) => {
  page.value = 0
  if (props.overlayStyle !== 'history' || pages.value < 2) return
  const cycle = setInterval(() => {
    page.value = (page.value + 1) % pages.value
  }, 10000)
  cleanup(() => clearInterval(cycle))
})

const winStreak = computed(() => {
  const end = games.value.findIndex((g) => g.result !== 'Win')
  return end < 0 ? games.value.length : end
})
const loseStreak = computed(() => {
  const end = games.value.findIndex((g) => g.result !== 'Lose')
  return end < 0 ? games.value.length : end
})
const event = computed(() => {
  if (latest.value?.promoted)
    return { icon: TrendingUp, title: text.value.rankUp, value: displayRank.value, tone: 'positive' }
  if (latest.value?.distinction)
    return {
      icon: Trophy,
      title: text.value.distinction,
      value: score(latest.value.performance),
      tone: 'positive',
    }
  if (winStreak.value >= 3)
    return {
      image: '/valorant/fire-apple.png',
      title: text.value.winStreak,
      value: winStreak.value,
      tone: 'positive',
    }
  if (loseStreak.value >= 3)
    return {
      image: '/valorant/skull-apple.png',
      title: text.value.loseStreak,
      value: loseStreak.value,
      tone: 'negative',
    }
  if (props.preview)
    return {
      image: '/valorant/fire-apple.png',
      title: text.value.winStreak,
      value: 3,
      tone: 'positive',
    }
  return null
})
const visible = ref(false)
watch(
  [() => props.overlayStyle, () => latest.value?.id, () => event.value?.title],
  (current, previous, cleanup) => {
    visible.value = false
    if (props.preview || current[0] !== 'alerts' || previous[0] !== 'alerts' || !current[2]) return
    visible.value = true
    const timer = setTimeout(() => {
      visible.value = false
    }, 8000)
    cleanup(() => clearTimeout(timer))
  },
)
</script>
<template>
  <div
    v-if="overlayStyle !== 'alerts' || (event && (preview || visible))"
    class="panel"
    :class="[
      overlayStyle,
      {
        glow: !disabledGlowEffect,
        framed: !disabledBackground && !disabledBorder,
        'backdrop-blur-md': !disabledBlur,
      },
    ]"
    :style="{
      fontFamily: overlayFont,
      color: textColor,
      backgroundColor: disabledBackground
        ? 'transparent'
        : overlayBackground(backgroundColor, overlayStyle),
      '--muted': primaryTextColor,
      '--win': winColor,
      '--loss': loseColor,
    }"
  >
    <div v-if="overlayStyle === 'session' || overlayStyle === 'ticker'" class="line">
      <div v-if="overlayStyle === 'session'" class="line rank">
        <img :src="rankImage" alt="" class="badge size-12" />
        <div>
          <strong>{{ displayRank }}</strong
          ><small>{{ rr }} RR</small>
        </div>
      </div>
      <div v-for="field in fields" :key="field.bit" class="metric">
        <img v-if="field.bit === 1" :src="rankImage" alt="" class="badge size-7" />
        <div>
          <small v-if="field.bit !== 1">{{ field.label }}</small
          ><strong>{{ field.value }}</strong>
        </div>
      </div>
    </div>

    <header v-if="['session', 'history', 'form'].includes(overlayStyle)" class="line">
      <span>{{ overlayStyle === 'form' ? text.form : text.session }}</span>
      <strong v-if="!disabledWinLose"
        ><b class="positive">{{ wins }}{{ text.winShort }}</b> <b class="negative">{{ losses }}{{ text.loseShort }}</b></strong
      >
      <b v-if="!disabledLastMatchPoints" :class="tone(totalRR)">{{ delta(totalRR) }}</b>
      <small v-if="overlayStyle === 'history'" class="ml-auto"
        ><span v-if="pages > 1">{{ page + 1 }}/{{ pages }} · </span> {{ text.avg }} <b>{{ average }}</b></small
      >
    </header>
    <div v-if="overlayStyle === 'session' || overlayStyle === 'form'" class="slots">
      <div
        v-for="(game, i) in slots"
        :key="game?.id ?? i"
        class="slot"
        :class="[game && outcome(game), { underlined: !disabledSlotUnderline }]"
      >
        <AgentPortrait v-if="game" :game="game" class="size-8" />
        <span v-else class="size-8 rounded-md bg-white/5" />
        <b v-if="overlayStyle === 'form'">{{ score(game?.performance) }}</b>
      </div>
    </div>

    <template v-if="overlayStyle === 'history'">
      <div v-for="game in history" :key="game.id" class="line row">
        <AgentPortrait :game="game" class="size-10" />
        <div class="grow">
          <b>{{ game.map }}</b>
          <small
            ><b :class="outcome(game)">{{ resultLabel(game.result) }}</b> {{ game.won }}–{{ game.lost }}
            <b v-if="!disabledLastMatchPoints" :class="tone(game.rr)">{{ delta(game.rr) }}</b>
          </small>
        </div>
        <div class="text-right">
          {{ game.kills }}/{{ game.deaths }}/{{ game.assists
          }}<small>{{ kd(game.kills, game.deaths) }} K/D</small>
        </div>
        <strong class="rating">{{ score(game.performance) }}</strong>
      </div>
    </template>
    <div
      v-if="!latest && ['history', 'last_match'].includes(overlayStyle)"
      class="py-3 text-center"
    >
      {{ text.waiting }}
    </div>
    <template v-if="overlayStyle === 'last_match' && latest">
      <div class="line">
        <AgentPortrait :game="latest" class="size-14" />
        <div class="grow">
          <strong>{{ latest.map }}</strong
          ><small>{{ latest.agent }}</small>
        </div>
        <div class="text-right">
          <strong :class="outcome(latest)"
            >{{ resultLabel(latest.result) }} · {{ latest.won }}–{{ latest.lost }}</strong
          >
          <small v-if="!disabledLastMatchPoints"
            ><b :class="tone(latest.rr)">{{ delta(latest.rr) }}</b></small
          >
        </div>
      </div>
      <div class="line row justify-between">
        <div><small>K/D/A</small>{{ latest.kills }}/{{ latest.deaths }}/{{ latest.assists }}</div>
        <div><small>K/D</small>{{ kd(latest.kills, latest.deaths) }}</div>
        <div><small>HS%</small>{{ hs(latest.headshots, latest.hits) }}</div>
        <div class="text-right"><small>{{ text.performance }}</small>{{ score(latest.performance) }}</div>
      </div>
    </template>
    <div v-if="overlayStyle === 'rank_goal'" class="line">
      <img class="badge size-14" :src="rankImage" alt="" />
      <div class="grow">
        <small>{{ displayRank }} · {{ rr }} RR</small>
        <div class="line justify-between">
          <strong>{{ displayGoalRank }}</strong>
          <small v-if="rankIcon >= 3">{{
            remaining ? text.ranksLeft(remaining) : text.goalReached
          }}</small>
        </div>
        <div
          v-if="!disabledProgress"
          class="relative mt-2 h-1.5 overflow-hidden rounded-full"
          :style="{ background: progressBackground(progressBgColor, overlayStyle) }"
        >
          <div
            class="h-full rounded-full"
            :style="{ width: progress + '%', background: progressColor }"
          />
          <span
            v-for="i in rankIcon >= 3 ? Math.max(0, remaining - 1) : 0"
            :key="i"
            class="absolute inset-y-0 w-1"
            :style="{ left: (i * 100) / remaining + '%', background: backgroundColor }"
          />
        </div>
      </div>
      <img class="badge size-11" :src="`/ranks/${goalTier}.webp`" alt="" />
    </div>
    <div v-if="overlayStyle === 'alerts' && event" class="line" :class="event.tone">
      <img
        v-if="'image' in event"
        :src="event.image"
        alt=""
        class="size-10 shrink-0 object-contain"
      />
      <component :is="event.icon" v-else class="size-10 shrink-0" />
      <div>
        <small>{{ event.title }}</small
        ><strong>{{ event.value }}</strong>
      </div>
      <img class="badge ml-auto size-14" :src="rankImage" alt="" />
    </div>
  </div>
</template>
<style scoped>
.panel {
  width: 400px;
  padding: 15px 18px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.framed {
  box-shadow: inset 0 0 0 2px #ffffff1a;
}
.line,
.metric {
  display: flex;
  align-items: center;
  gap: 12px;
}
strong {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
b {
  font-weight: 600;
}
small {
  display: block;
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
  opacity: 0.82;
}
header strong {
  font-size: 16px;
  font-weight: 600;
}
.slot b {
  font-size: 12px;
  font-weight: 600;
}
.rating {
  font-size: 17px;
  font-weight: 600;
}
.positive {
  color: var(--win);
}
.negative {
  color: var(--loss);
}
.glow .badge {
  filter: drop-shadow(0 0 12px #ffffff40);
}
.glow strong,
.glow b.positive,
.glow b.negative {
  text-shadow: 0 0 12px color-mix(in srgb, currentColor 48%, transparent);
}
.history {
  min-height: 365px;
}
.session,
.form {
  width: 470px;
}
.session header,
.row {
  margin-top: 11px;
  padding-top: 10px;
  border-top: 1px solid #ffffff1a;
}
.session .rank {
  margin-right: auto;
}
.metric {
  text-align: center;
  justify-content: center;
  flex: 1;
}
.metric + .metric {
  border-left: 1px solid #ffffff26;
  padding-left: 12px;
}
.slots {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  margin-top: 10px;
  gap: 5px;
}
.slot {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 4px 0;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 9%, transparent);
}
.slot.underlined.positive,
.slot.underlined.negative {
  box-shadow: inset 0 -2px currentColor;
}
.slot:not(.positive, .negative) {
  background: #ffffff06;
}
.rating {
  min-width: 52px;
  text-align: center;
  border-radius: 6px;
  background: #ffffff10;
  padding: 5px;
}
.ticker {
  width: max-content;
  padding: 9px 16px;
}
.ticker .metric {
  flex: auto;
  gap: 6px;
}
.ticker .metric div {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ticker strong {
  font-size: 16px;
}
.alerts {
  width: 310px;
}
.alerts strong {
  font-size: 26px;
}
@media (prefers-reduced-motion: no-preference) {
  .alerts {
    animation: appear 210ms ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
  }
}
</style>
