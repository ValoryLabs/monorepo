<script setup lang="ts">
import { useSettingsStore } from '@/stores'
import { Check, Copy, FlaskConical, X } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

const { t } = useI18n()
const settingsStore = useSettingsStore()
const {
  overlayDimensions,
  previewZoom,
  previewEffectiveScale,
  previewScenario,
  isPreviewSimulated,
  configuratorActive,
} = storeToRefs(settingsStore)

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const scaleLabel = computed(() => {
  const pct = Math.round(previewEffectiveScale.value * 100)
  return previewZoom.value === 'fit' ? `${t('preview.zoom.fit')} ${pct}%` : `${pct}%`
})

const copyDimensions = async () => {
  const value = overlayDimensions.value
  if (!value || value === '0 x 0') return
  try {
    await navigator.clipboard.writeText(value)
    copied.value = true
    toast.success(t('preview.copiedSize'), { description: value })
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    // Clipboard may be unavailable in restricted contexts
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <div class="pointer-events-none absolute top-3 right-3 left-3 z-40 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <button
        v-if="configuratorActive && isPreviewSimulated"
        type="button"
        class="pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-amber-400/25 bg-zinc-950/75 px-3 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-md transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-zinc-900/90 active:scale-[0.97]"
        @click="settingsStore.resetPreviewSimulation()"
      >
        <FlaskConical class="size-3.5 text-amber-300" aria-hidden="true" />
        <span>
          {{
            previewScenario !== 'live'
              ? t(`preview.simulation.scenarios.${previewScenario}`)
              : t('preview.simulatedBadge')
          }}
        </span>
        <X class="ml-0.5 size-3 opacity-70" aria-hidden="true" />
      </button>
    </div>

    <button
      type="button"
      :title="t('preview.copySize')"
      class="pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-zinc-950/70 px-3 text-xs font-medium text-zinc-200 shadow-lg backdrop-blur-md transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-white/20 hover:bg-zinc-900/85 active:scale-[0.97]"
      @click="copyDimensions"
    >
      <span class="font-mono tabular-nums">{{ overlayDimensions }} px</span>
      <span class="h-3 w-px bg-white/15" aria-hidden="true" />
      <span class="text-zinc-400 tabular-nums">{{ scaleLabel }}</span>
      <Check
        v-if="copied"
        class="size-3.5 text-emerald-400"
        :stroke-width="2.5"
        aria-hidden="true"
      />
      <Copy v-else class="size-3.5 text-zinc-400" aria-hidden="true" />
    </button>
  </div>
</template>
