<script setup lang="ts">
import { useSettingsStore } from '@/stores'
import { Ban, Check } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { PreviewHeader, PreviewRoot } from '.'

const { t } = useI18n()
const { previewImage } = storeToRefs(useSettingsStore())
const group = useId()
const maps = [
  'Abyss',
  'Ascent',
  'Bind',
  'Breeze',
  'Corrode',
  'Fracture',
  'Haven',
  'Icebox',
  'Lotus',
  'Pearl',
  'Split',
  'Sunset',
].map((name) => ({ name, id: name.toLowerCase() }))
</script>

<template>
  <PreviewRoot role="radiogroup" :aria-labelledby="group">
    <PreviewHeader :title-id="group">
      <label class="cursor-pointer">
        <input v-model="previewImage" type="radio" :name="group" value="none" class="peer sr-only" />
        <span
          class="flex min-h-8 items-center gap-1.5 rounded-lg border border-white/15 px-2.5 text-xs font-medium text-zinc-300 transition-colors duration-150 peer-checked:border-white peer-checked:bg-white peer-checked:text-zinc-950 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white hover:border-white/50"
        >
          <Ban class="size-3.5" aria-hidden="true" />
          {{ t('components.settings.tabs.valorant.sections.preview.none') }}
        </span>
      </label>
    </PreviewHeader>
    <div class="grid grid-cols-2 gap-3 @md:grid-cols-3 @xl:grid-cols-4">
      <label v-for="map in maps" :key="map.id" class="group relative cursor-pointer">
        <input
          v-model="previewImage"
          type="radio"
          :name="group"
          :value="map.id"
          class="peer sr-only"
        />
        <img
          class="aspect-video w-full rounded-lg object-cover"
          :src="`/valorant/settings/preview_thumbnails/${map.id}.webp`"
          alt=""
        />
        <span
          class="absolute inset-0 flex items-end rounded-lg bg-linear-to-t from-black/80 via-black/10 to-transparent px-3 pb-2 text-sm font-medium text-white ring-1 ring-white/10 ring-inset transition-shadow duration-150 group-hover:ring-white/50 peer-checked:ring-2 peer-checked:ring-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white"
        >
          {{ map.name }}
        </span>
        <Check
          v-if="previewImage === map.id"
          class="absolute top-2 right-2 size-5 rounded-full bg-white p-1 text-black"
          :stroke-width="3"
          aria-hidden="true"
        />
      </label>
    </div>
  </PreviewRoot>
</template>
