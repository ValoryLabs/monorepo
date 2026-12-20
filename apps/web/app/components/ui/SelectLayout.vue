<script setup lang="ts">
import CustomPresetOverlay from '@/components/overlays/valorant/CustomPresetOverlay.vue'
import SessionOverlay from '@/components/overlays/valorant/SessionOverlay.vue'
import TiltCard from '@/components/ui/TiltCard.vue'
import {
  customPresetStyles,
  defaultPresetFont,
  isCustomPresetStyle,
  presetPreviewZoom,
} from '@/constants/valorantCustomPresets'
import { valorantOverlayDefaults } from '@/constants/valorantOverlayDefaults'
import { isSessionStyle, sessionStyles } from '@/constants/valorantSession'
import { useValorantOverlayStore, useValorantStore } from '@/stores'
import { Check } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const overlayStyle = defineModel<string>({ required: true })

const valorantStore = useValorantStore()
const valorantOverlayStore = useValorantOverlayStore()
const { overlayLanguage } = storeToRefs(valorantOverlayStore)
const {
  AccountInformation,
  MMRInformation,
  lastMatches,
  winCount,
  loseCount,
  seasonWinrate,
  sessionMatches,
} = storeToRefs(valorantStore)

const hasPlayerData = computed(() => Boolean(AccountInformation.value.name))
const previewRiotId = computed(() =>
  AccountInformation.value.name
    ? `${AccountInformation.value.name}#${AccountInformation.value.tag}`
    : 'haxgun#VAL',
)

const previewMaps = [
  'ascent',
  'haven',
  'bind',
  'lotus',
  'split',
  'sunset',
  'icebox',
  'pearl',
  'breeze',
  'fracture',
  'abyss',
  'corrode',
] as const

const images = [
  {
    codeName: 'old',
    src: '/valorant/overlay_previews/old.webp',
  },
  {
    codeName: 'new',
    src: '/valorant/overlay_previews/new.webp',
  },
  {
    codeName: 'new_v2',
    src: '/valorant/overlay_previews/new_v2.webp',
  },
  {
    codeName: 'minimal',
    src: '/valorant/overlay_previews/minimal.webp',
  },
  ...sessionStyles.map((codeName, i) => ({
    codeName,
    src: `/valorant/overlay_previews/bg/${previewMaps[i % previewMaps.length]}.webp`,
  })),
  ...customPresetStyles.map((codeName, i) => ({
    codeName,
    src: `/valorant/overlay_previews/bg/${previewMaps[(i + sessionStyles.length) % previewMaps.length]}.webp`,
  })),
]
</script>

<template>
  <div class="grid w-full grid-cols-2 gap-4 px-2 py-1.5">
    <button
      class="preset group flex min-w-0 cursor-pointer flex-col items-start gap-3 text-sm"
      v-for="image in images"
      type="button"
      :aria-pressed="overlayStyle === image.codeName"
      @click="overlayStyle = image.codeName"
      :key="image.codeName"
    >
      <TiltCard
        class="outline-second rounded outline-2 outline-offset-3 transition-[transform,scale,outline-color] motion-safe:group-hover:scale-102 group-hover:outline-white"
        :class="[overlayStyle === image.codeName ? 'outline-white' : '']"
      >
        <div
          v-if="isSessionStyle(image.codeName)"
          class="pointer-events-none relative grid h-[68px] w-30 place-items-center overflow-hidden rounded bg-[#181d29]"
          aria-hidden="true"
        >
          <img
            :src="image.src"
            alt=""
            class="absolute inset-0 block h-full w-full object-cover"
            loading="lazy"
          />
          <div
            class="relative"
            :style="{
              zoom: image.codeName === 'ticker' ? 0.18 : image.codeName === 'history' ? 0.18 : 0.24,
            }"
          >
            <SessionOverlay
              v-bind="{ ...valorantOverlayDefaults, overlayStyle: image.codeName }"
              :overlay-language="overlayLanguage"
              :matches="hasPlayerData ? sessionMatches : []"
              :rank-icon="hasPlayerData ? MMRInformation.current.tier.id : 22"
              :rank="hasPlayerData ? MMRInformation.current.tier.name : 'Ascendant 2'"
              :rr="hasPlayerData ? MMRInformation.current.rr : 78"
              preview
            />
          </div>
        </div>
        <div
          v-else-if="isCustomPresetStyle(image.codeName)"
          class="pointer-events-none relative grid h-[68px] w-30 place-items-center overflow-hidden rounded bg-[#181d29]"
          aria-hidden="true"
        >
          <img
            :src="image.src"
            alt=""
            class="absolute inset-0 block h-full w-full object-cover"
            loading="lazy"
          />
          <div
            class="relative"
            :style="{
              zoom: presetPreviewZoom[image.codeName],
            }"
          >
            <CustomPresetOverlay
              v-bind="{
                ...valorantOverlayDefaults,
                overlayStyle: image.codeName,
                overlayFont: defaultPresetFont[image.codeName],
                backgroundColor: '#0b0d12',
                primaryTextColor: '#b7b7bd',
                progressColor: '#ff4655',
                winColor: '#4ade80',
                loseColor: '#f87171',
              }"
              :matches="hasPlayerData ? sessionMatches : []"
              :overlay-language="overlayLanguage"
              :seasonal="hasPlayerData ? MMRInformation.seasonal : []"
              :rank-icon="hasPlayerData ? MMRInformation.current.tier.id : 25"
              :rank="hasPlayerData ? MMRInformation.current.tier.name : 'Immortal 2'"
              :rr="hasPlayerData ? MMRInformation.current.rr : 87"
              :elo="hasPlayerData ? MMRInformation.current.elo : 1862"
              :win="hasPlayerData ? winCount : 5"
              :lose="hasPlayerData ? loseCount : 2"
              :pts-delta="hasPlayerData ? MMRInformation.current.last_change : 17"
              :season-win-rate="hasPlayerData ? seasonWinrate : 57"
              :last-matches="
                hasPlayerData ? lastMatches : ['Win', 'Win', 'Lose', 'Win', 'Win']
              "
              :peak-id="hasPlayerData ? (MMRInformation.peak?.tier.id ?? 0) : 27"
              :peak-name="hasPlayerData ? (MMRInformation.peak?.tier.name ?? 'Unranked') : 'Radiant'"
              :peak-r-r="hasPlayerData ? (MMRInformation.peak?.rr ?? 0) : 612"
              :leaderboard-place="hasPlayerData ? MMRInformation.leaderboard_placement : 418"
              :riot-id="previewRiotId"
              preview
            />
          </div>
        </div>
        <img v-else class="pointer-events-none w-30" :src="image.src" alt="" />
        <Check
          class="mark pointer-events-none absolute top-1.5 right-1.5 z-20 size-4.5 rounded-full bg-white p-0.5 text-black shadow-sm"
          :stroke-width="3"
          aria-hidden="true"
        />
      </TiltCard>

      <div
        class="text-second inline-flex max-w-full items-center gap-1.5 text-left font-medium transition-colors group-hover:text-white"
        :class="[overlayStyle === image.codeName ? 'text-white' : '']"
      >
        <span class="min-w-0 wrap-anywhere">{{ t(`components.selectLayout.${image.codeName}`) }}</span>
      </div>
    </button>
  </div>
</template>

<style scoped>
.preset[aria-pressed='false'] .mark {
  opacity: 0;
  scale: 0.8;
}
@media (prefers-reduced-motion: no-preference) {
  .preset:not(:focus-visible) .mark {
    transition:
      opacity 120ms,
      scale 170ms var(--ease-config);
  }
  .preset {
    transition: scale 130ms var(--ease-config);
  }
  .preset:active:not(:focus-visible) {
    scale: 0.975;
  }
}
</style>
