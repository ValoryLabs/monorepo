<script setup lang="ts">
import {
  PREVIEW_MAPS,
  PREVIEW_SPECIAL_BACKGROUNDS,
  getPreviewSwatchStyle,
} from '@/constants/valorantPreview'
import { useSettingsStore } from '@/stores'
import { Check, Trash2, Upload } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { PreviewHeader, PreviewRoot } from '.'

const { t } = useI18n()
const settingsStore = useSettingsStore()
const { previewImage, customPreviewUrl } = storeToRefs(settingsStore)
const group = useId()
const fileInputRef = ref<HTMLInputElement | null>(null)

const triggerUpload = () => fileInputRef.value?.click()

const handleFileSelected = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) settingsStore.setCustomPreviewFile(file)
  input.value = ''
}
</script>

<template>
  <PreviewRoot role="radiogroup" :aria-labelledby="group">
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      class="sr-only"
      @change="handleFileSelected"
    />

    <PreviewHeader :title-id="group">
      <div class="flex items-center gap-1.5">
        <button
          v-if="customPreviewUrl"
          type="button"
          class="flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-2.5 text-xs font-medium text-zinc-300 transition-colors duration-150 hover:border-white/40 hover:text-white active:scale-[0.97]"
          @click="settingsStore.clearCustomPreview()"
        >
          <Trash2 class="size-3.5" aria-hidden="true" />
          {{ t('preview.backgrounds.removeCustom') }}
        </button>
        <button
          type="button"
          class="flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:border-white/40 hover:bg-white/10 active:scale-[0.97]"
          @click="triggerUpload"
        >
          <Upload class="size-3.5" aria-hidden="true" />
          {{ t('preview.backgrounds.upload') }}
        </button>
      </div>
    </PreviewHeader>

    <div class="grid grid-cols-2 gap-2.5 @md:grid-cols-3 @xl:grid-cols-6">
      <label
        v-for="bg in PREVIEW_SPECIAL_BACKGROUNDS"
        :key="bg.id"
        class="group relative cursor-pointer"
        @click="bg.id === 'custom' && !customPreviewUrl ? triggerUpload() : undefined"
      >
        <input
          v-model="previewImage"
          type="radio"
          :name="group"
          :value="bg.id"
          class="peer sr-only"
        />
        <span
          class="flex aspect-video w-full items-end rounded-lg px-2.5 pb-2 text-xs font-medium ring-1 ring-white/15 ring-inset transition-shadow duration-150 group-hover:ring-white/50 peer-checked:ring-2 peer-checked:ring-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white"
          :style="getPreviewSwatchStyle(bg.id, customPreviewUrl)"
        >
          <span
            class="rounded bg-black/55 px-1.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs"
          >
            {{ t(`preview.backgrounds.${bg.id}`) }}
          </span>
        </span>
        <Check
          v-if="previewImage === bg.id"
          class="absolute top-2 right-2 size-5 rounded-full bg-white p-1 text-black"
          :stroke-width="3"
          aria-hidden="true"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-3 @md:grid-cols-3 @xl:grid-cols-4">
      <label v-for="map in PREVIEW_MAPS" :key="map.id" class="group relative cursor-pointer">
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
