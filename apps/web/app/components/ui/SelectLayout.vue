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
import { Check } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const overlayStyle = defineModel<string>({ required: true })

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
  ...sessionStyles.map((codeName) => ({ codeName, src: '' })),
  ...customPresetStyles.map((codeName) => ({ codeName, src: '' })),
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
          class="pointer-events-none grid h-[68px] w-30 place-items-center overflow-hidden rounded bg-[#181d29]"
          aria-hidden="true"
        >
          <div
            :style="{
              zoom: image.codeName === 'ticker' ? 0.18 : image.codeName === 'history' ? 0.18 : 0.24,
            }"
          >
            <SessionOverlay
              v-bind="{ ...valorantOverlayDefaults, overlayStyle: image.codeName }"
              :rank-icon="22"
              rank="Ascendant 2"
              :rr="78"
              preview
            />
          </div>
        </div>
        <div
          v-else-if="isCustomPresetStyle(image.codeName)"
          class="pointer-events-none grid h-[68px] w-30 place-items-center overflow-hidden rounded bg-[#181d29]"
          aria-hidden="true"
        >
          <div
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
              :rank-icon="25"
              rank="Immortal 2"
              :rr="87"
              :elo="1862"
              :win="5"
              :lose="2"
              :pts-delta="17"
              :season-win-rate="57"
              :last-matches="['Win', 'Win', 'Lose', 'Win', 'Win']"
              :peak-id="27"
              peak-name="Radiant"
              :peak-r-r="612"
              :leaderboard-place="418"
              riot-id="haxgun#VAL"
              preview
            />
          </div>
        </div>
        <img v-else class="pointer-events-none w-30" :src="image.src" alt="" />
      </TiltCard>

      <div
        class="text-second inline-flex max-w-full items-center gap-1.5 text-left font-medium transition-colors group-hover:text-white"
        :class="[overlayStyle === image.codeName ? 'text-white' : '']"
      >
        <span class="min-w-0 wrap-anywhere">{{ t(`components.selectLayout.${image.codeName}`) }}</span>
        <Check
          class="mark pointer-events-none size-4 shrink-0 rounded-full bg-white p-0.5 text-black"
          :stroke-width="3"
          aria-hidden="true"
        />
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
