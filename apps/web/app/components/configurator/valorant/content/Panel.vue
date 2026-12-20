<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Popover, PopoverContent } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  PREVIEW_AGENTS,
  PREVIEW_MAPS,
  PREVIEW_RANKS,
  PREVIEW_SCENARIOS,
  PREVIEW_SPECIAL_BACKGROUNDS,
  PREVIEW_ZOOM_OPTIONS,
  getPreviewSwatchStyle,
  type PreviewAlignTarget,
} from '@/constants/valorantPreview'
import { useSettingsStore, useValorantOverlayStore } from '@/stores'
import { exportElementToPng } from '@/utils/exportOverlayPng'
import {
  Camera,
  Check,
  Crosshair,
  Expand,
  FlaskConical,
  Grid3x3,
  ImageDown,
  Image as ImageIcon,
  Minimize2,
  Monitor,
  RotateCcw,
  Scan,
  Trash2,
  Upload,
} from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { PopoverAnchor } from 'reka-ui'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

type ToolbarPopover = 'background' | 'simulation' | 'zoom' | 'align' | 'reset'

const { t } = useI18n()

const settingsStore = useSettingsStore()
const valorantOverlayStore = useValorantOverlayStore()

const {
  previewImage,
  previewZoom,
  previewGrid,
  previewFrame16x9,
  previewCamMockup,
  previewEffectiveScale,
  previewScenario,
  previewRankOverride,
  previewAgentOverride,
  customPreviewUrl,
  isPreviewSimulated,
  isPreviewFullscreen,
  showShortcuts,
} = storeToRefs(settingsStore)
const { overlayStyle } = storeToRefs(valorantOverlayStore)

const fileInputRef = ref<HTMLInputElement | null>(null)
const bgBtnRef = ref<HTMLElement | null>(null)
const simBtnRef = ref<HTMLElement | null>(null)
const zoomBtnRef = ref<HTMLElement | null>(null)
const alignBtnRef = ref<HTMLElement | null>(null)
const resetBtnRef = ref<HTMLElement | null>(null)

const activePopover = ref<ToolbarPopover | null>(null)

const isFullscreen = computed(() => isPreviewFullscreen.value)

const zoomCurrentLabel = computed(() =>
  previewZoom.value === 'fit'
    ? `${t('preview.zoom.fit')} (${Math.round(previewEffectiveScale.value * 100)}%)`
    : `${Math.round(previewZoom.value * 100)}%`,
)

const alignTargets: readonly PreviewAlignTarget[] = [
  'top_left',
  'top_right',
  'center',
  'bottom_left',
  'bottom_right',
]

const togglePopover = (name: ToolbarPopover) => {
  activePopover.value = activePopover.value === name ? null : name
}

const setPopoverOpen = (name: ToolbarPopover, open: boolean) => {
  if (open) {
    activePopover.value = name
  } else if (activePopover.value === name) {
    activePopover.value = null
  }
}

const preventSelfDismiss = (event: Event, el: HTMLElement | null) => {
  const target = event.target as Node | null
  if (target && el?.contains(target)) {
    event.preventDefault()
  }
}

const triggerUpload = () => {
  fileInputRef.value?.click()
}

const handleFileSelected = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    settingsStore.setCustomPreviewFile(file)
  }
  input.value = ''
}

const selectZoom = (option: 'fit' | number) => {
  previewZoom.value = option
  activePopover.value = null
}

const exportingPng = ref(false)

const handleExportPng = async () => {
  if (exportingPng.value) return
  const target = document.querySelector<HTMLElement>('[data-overlay-measure]')
  if (!target) return
  exportingPng.value = true
  try {
    await exportElementToPng(target, `valory-${overlayStyle.value}.png`, 2)
    toast.success(t('preview.tools.exportedPng'))
  } catch (error) {
    console.error('PNG export failed:', error)
    toast.error(t('preview.tools.exportPngError'))
  } finally {
    exportingPng.value = false
  }
}

const confirmResetStyle = () => {
  const snapshot = valorantOverlayStore.getSnapshot()
  valorantOverlayStore.reset()
  activePopover.value = null
  toast(t('preview.tools.styleResetToast'), {
    action: {
      label: t('preview.tools.undo'),
      onClick: () => {
        valorantOverlayStore.applySnapshot(snapshot, { recordHistory: true, save: true })
      },
    },
  })
}
</script>

<template>
  <div
    role="toolbar"
    :aria-label="t('components.preview')"
    class="absolute bottom-3 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-white/10 bg-zinc-950/80 p-1 shadow-2xl backdrop-blur-md"
  >
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      class="sr-only"
      @change="handleFileSelected"
    />

    <TooltipProvider :delay-duration="350" :skip-delay-duration="250">
      <!-- Background Picker -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            ref="bgBtnRef"
            type="button"
            class="toolbar-btn w-8"
            :class="activePopover === 'background' && 'bg-white/15 text-white'"
            :aria-expanded="activePopover === 'background'"
            :aria-label="t('preview.backgrounds.label')"
            @click="togglePopover('background')"
          >
            <ImageIcon class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <span class="flex items-center gap-2">
            {{ t('preview.backgrounds.label') }}
            <Kbd v-if="showShortcuts" keys="B" />
          </span>
        </TooltipContent>
      </Tooltip>

      <!-- Simulation / Test Data -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            ref="simBtnRef"
            type="button"
            class="toolbar-btn relative w-8"
            :class="[
              activePopover === 'simulation' && 'bg-white/15 text-white',
              isPreviewSimulated && 'bg-amber-400/15 text-amber-200 hover:bg-amber-400/20',
            ]"
            :aria-expanded="activePopover === 'simulation'"
            :aria-label="t('preview.simulation.label')"
            @click="togglePopover('simulation')"
          >
            <FlaskConical class="size-4" aria-hidden="true" />
            <span
              v-if="isPreviewSimulated"
              class="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-amber-400"
              aria-hidden="true"
            />
          </button>
        </TooltipTrigger>
        <TooltipContent>{{ t('preview.simulation.label') }}</TooltipContent>
      </Tooltip>

      <span class="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />

      <!-- Zoom / Fit (icon-only) -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            ref="zoomBtnRef"
            type="button"
            class="toolbar-btn w-8"
            :class="
              (activePopover === 'zoom' || previewZoom !== 'fit') && 'bg-white/15 text-white'
            "
            :aria-expanded="activePopover === 'zoom'"
            :aria-label="t('preview.zoom.tooltip')"
            @click="togglePopover('zoom')"
          >
            <Scan class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <span class="flex items-center gap-2">
            {{ t('preview.zoom.tooltip') }} · {{ zoomCurrentLabel }}
            <Kbd v-if="showShortcuts" keys="0" />
            <Kbd v-if="showShortcuts" keys="1" />
          </span>
        </TooltipContent>
      </Tooltip>

      <!-- 16:9 Stage Toggle -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            class="toolbar-btn w-8"
            :class="previewFrame16x9 && 'bg-white/15 text-white'"
            :aria-pressed="previewFrame16x9"
            :aria-label="t('preview.tools.frame16x9')"
            @click="previewFrame16x9 = !previewFrame16x9"
          >
            <Monitor class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>{{ t('preview.tools.frame16x9') }}</TooltipContent>
      </Tooltip>

      <!-- Grid & Snap Toggle -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            class="toolbar-btn w-8"
            :class="previewGrid && 'bg-white/15 text-white'"
            :aria-pressed="previewGrid"
            :aria-label="t('preview.tools.grid')"
            @click="previewGrid = !previewGrid"
          >
            <Grid3x3 class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <span class="flex items-center gap-2">
            {{ t('preview.tools.grid') }}
            <Kbd v-if="showShortcuts" keys="G" />
          </span>
        </TooltipContent>
      </Tooltip>

      <!-- Webcam Mockup Toggle (only for cam_frame_bar) -->
      <Tooltip v-if="overlayStyle === 'cam_frame_bar'">
        <TooltipTrigger as-child>
          <button
            type="button"
            class="toolbar-btn w-8"
            :class="previewCamMockup && 'bg-white/15 text-white'"
            :aria-pressed="previewCamMockup"
            :aria-label="t('preview.tools.camMockup')"
            @click="previewCamMockup = !previewCamMockup"
          >
            <Camera class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>{{ t('preview.tools.camMockup') }}</TooltipContent>
      </Tooltip>

      <!-- Align / Position -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            ref="alignBtnRef"
            type="button"
            class="toolbar-btn w-8"
            :class="activePopover === 'align' && 'bg-white/15 text-white'"
            :aria-expanded="activePopover === 'align'"
            :aria-label="t('preview.align.label')"
            @click="togglePopover('align')"
          >
            <Crosshair class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <span class="flex items-center gap-2">
            {{ t('preview.align.center') }}
            <Kbd v-if="showShortcuts" keys="C" />
          </span>
        </TooltipContent>
      </Tooltip>

      <span class="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />

      <!-- Export PNG preview -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            class="toolbar-btn w-8"
            :disabled="exportingPng"
            :aria-label="t('preview.tools.exportPng')"
            @click="handleExportPng"
          >
            <ImageDown class="size-4" :class="exportingPng && 'animate-pulse opacity-60'" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>{{ t('preview.tools.exportPng') }}</TooltipContent>
      </Tooltip>

      <!-- Fullscreen -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            class="toolbar-btn w-8"
            :aria-label="t('components.tooltips.fullscreen')"
            @click="settingsStore.toggleFullscreen()"
          >
            <Minimize2 v-if="isFullscreen" class="size-4" aria-hidden="true" />
            <Expand v-else class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <span class="flex items-center gap-2">
            {{ t('components.tooltips.fullscreen') }}
            <Kbd v-if="showShortcuts" keys="F" />
          </span>
        </TooltipContent>
      </Tooltip>

      <!-- Reset Style -->
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            ref="resetBtnRef"
            type="button"
            class="toolbar-btn w-8 text-zinc-300 hover:text-white"
            :class="activePopover === 'reset' && 'bg-white/15 text-white'"
            :aria-expanded="activePopover === 'reset'"
            :aria-label="t('preview.tools.resetStyle')"
            @click="togglePopover('reset')"
          >
            <RotateCcw class="size-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <span class="flex items-center gap-2">
            {{ t('preview.tools.resetStyle') }}
            <Kbd v-if="showShortcuts" keys="R" />
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>

    <!-- Decoupled Popovers (separate PopperRoot from TooltipRoot) -->
    <Popover
      :open="activePopover === 'background'"
      @update:open="(v) => setPopoverOpen('background', v)"
    >
      <PopoverAnchor :reference="bgBtnRef ?? undefined" />
      <PopoverContent
        side="top"
        :side-offset="10"
        class="w-80 border-white/10 bg-zinc-950/95 p-3"
        @pointer-down-outside="(e) => preventSelfDismiss(e, bgBtnRef)"
      >
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-zinc-200">
              {{ t('preview.backgrounds.label') }}
            </span>
            <div class="flex items-center gap-1">
              <button
                v-if="customPreviewUrl"
                type="button"
                class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                @click="settingsStore.clearCustomPreview()"
              >
                <Trash2 class="size-3.5" aria-hidden="true" />
                {{ t('preview.backgrounds.removeCustom') }}
              </button>
              <button
                type="button"
                class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 active:scale-[0.97]"
                @click="triggerUpload"
              >
                <Upload class="size-3.5" aria-hidden="true" />
                {{ t('preview.backgrounds.upload') }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="bg in PREVIEW_SPECIAL_BACKGROUNDS"
              :key="bg.id"
              type="button"
              class="group relative flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition-[border-color,background-color] duration-150"
              :class="
                previewImage === bg.id
                  ? 'border-white/70 bg-white/10 text-white'
                  : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:bg-white/5'
              "
              @click="bg.id === 'custom' && !customPreviewUrl ? triggerUpload() : (previewImage = bg.id)"
            >
              <span
                class="size-4 shrink-0 rounded border border-white/15"
                :style="getPreviewSwatchStyle(bg.id, customPreviewUrl)"
                aria-hidden="true"
              />
              <span class="truncate">{{ t(`preview.backgrounds.${bg.id}`) }}</span>
            </button>
          </div>

          <div class="flex flex-col gap-1.5">
            <span class="text-[11px] font-medium text-zinc-400">
              {{ t('preview.backgrounds.maps') }}
            </span>
            <div class="grid grid-cols-4 gap-1.5">
              <button
                v-for="map in PREVIEW_MAPS"
                :key="map.id"
                type="button"
                class="group relative aspect-video cursor-pointer overflow-hidden rounded-md border transition-[border-color,transform] duration-150 active:scale-[0.96]"
                :class="
                  previewImage === map.id
                    ? 'border-white ring-1 ring-white'
                    : 'border-white/10 hover:border-white/40'
                "
                :title="map.name"
                @click="previewImage = map.id"
              >
                <img
                  class="size-full object-cover"
                  :src="`/valorant/settings/preview_thumbnails/${map.id}.webp`"
                  :alt="map.name"
                />
                <span
                  class="absolute inset-0 flex items-end bg-linear-to-t from-black/80 via-transparent to-transparent px-1 pb-0.5 text-[9px] font-medium text-white"
                >
                  {{ map.name }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>

    <Popover
      :open="activePopover === 'simulation'"
      @update:open="(v) => setPopoverOpen('simulation', v)"
    >
      <PopoverAnchor :reference="simBtnRef ?? undefined" />
      <PopoverContent
        side="top"
        :side-offset="10"
        class="w-72 border-white/10 bg-zinc-950/95 p-3"
        @pointer-down-outside="(e) => preventSelfDismiss(e, simBtnRef)"
      >
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-zinc-200">
              {{ t('preview.simulation.label') }}
            </span>
            <button
              v-if="isPreviewSimulated"
              type="button"
              class="cursor-pointer text-[11px] font-medium text-amber-300 transition-colors hover:text-amber-200"
              @click="settingsStore.resetPreviewSimulation()"
            >
              {{ t('preview.simulation.reset') }}
            </button>
          </div>

          <div class="flex flex-col gap-1.5">
            <span class="text-[11px] font-medium text-zinc-400">
              {{ t('preview.simulation.scenario') }}
            </span>
            <div class="grid grid-cols-2 gap-1">
              <button
                v-for="sc in PREVIEW_SCENARIOS"
                :key="sc"
                type="button"
                class="cursor-pointer truncate rounded-md border px-2 py-1.5 text-left text-xs transition-[border-color,background-color] duration-150"
                :class="
                  previewScenario === sc
                    ? 'border-white/70 bg-white/12 font-medium text-white'
                    : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:bg-white/5'
                "
                @click="previewScenario = sc"
              >
                {{ t(`preview.simulation.scenarios.${sc}`) }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-medium text-zinc-400">
                {{ t('preview.simulation.rank') }}
              </span>
              <select
                :value="previewRankOverride ?? ''"
                class="h-8 cursor-pointer rounded-md border border-white/10 bg-zinc-900 px-2 text-xs text-zinc-100 outline-none focus:border-white/30"
                @change="
                  previewRankOverride =
                    ($event.target as HTMLSelectElement).value === ''
                      ? null
                      : Number(($event.target as HTMLSelectElement).value)
                "
              >
                <option value="">{{ t('preview.simulation.defaultOption') }}</option>
                <option v-for="rank in PREVIEW_RANKS" :key="rank.id" :value="rank.id">
                  {{ rank.name }}
                </option>
              </select>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-medium text-zinc-400">
                {{ t('preview.simulation.agent') }}
              </span>
              <select
                :value="previewAgentOverride ?? ''"
                class="h-8 cursor-pointer rounded-md border border-white/10 bg-zinc-900 px-2 text-xs text-zinc-100 outline-none focus:border-white/30"
                @change="
                  previewAgentOverride =
                    ($event.target as HTMLSelectElement).value === ''
                      ? null
                      : ($event.target as HTMLSelectElement).value
                "
              >
                <option value="">{{ t('preview.simulation.defaultOption') }}</option>
                <option v-for="agent in PREVIEW_AGENTS" :key="agent.id" :value="agent.name">
                  {{ agent.name }}
                </option>
              </select>
            </label>
          </div>

          <div class="flex flex-col gap-1.5 border-t border-white/10 pt-2.5">
            <span class="text-[11px] font-medium text-zinc-400">
              {{ t('sidebar.studio.testAnimations') }}
            </span>
            <div class="flex flex-wrap gap-1">
              <button
                v-for="ev in [
                  { id: 'rank_up', key: 'animRankUp' },
                  { id: 'derank', key: 'animDerank' },
                  { id: 'rr_gain', key: 'animRrGain' },
                  { id: 'rr_loss', key: 'animRrLoss' },
                  { id: 'streak', key: 'animStreak' },
                ] as const"
                :key="ev.id"
                type="button"
                class="cursor-pointer rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-zinc-200 transition-[background-color,border-color,transform] duration-150 hover:border-white/25 hover:bg-white/10 active:scale-[0.96]"
                @click="settingsStore.triggerPreviewAnimation(ev.id)"
              >
                {{ t(`sidebar.studio.${ev.key}`) }}
              </button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>

    <Popover :open="activePopover === 'zoom'" @update:open="(v) => setPopoverOpen('zoom', v)">
      <PopoverAnchor :reference="zoomBtnRef ?? undefined" />
      <PopoverContent
        side="top"
        :side-offset="10"
        class="w-40 border-white/10 bg-zinc-950/95 p-1"
        @pointer-down-outside="(e) => preventSelfDismiss(e, zoomBtnRef)"
      >
        <button
          v-for="option in PREVIEW_ZOOM_OPTIONS"
          :key="String(option)"
          type="button"
          class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs tabular-nums transition-colors hover:bg-white/10"
          :class="previewZoom === option ? 'bg-white/10 font-medium text-white' : 'text-zinc-300'"
          @click="selectZoom(option)"
        >
          <span>
            {{
              option === 'fit'
                ? `${t('preview.zoom.fit')} (${Math.round(previewEffectiveScale * 100)}%)`
                : `${Math.round(option * 100)}%`
            }}
          </span>
          <Check v-if="previewZoom === option" class="size-3.5" aria-hidden="true" />
        </button>
      </PopoverContent>
    </Popover>

    <Popover :open="activePopover === 'align'" @update:open="(v) => setPopoverOpen('align', v)">
      <PopoverAnchor :reference="alignBtnRef ?? undefined" />
      <PopoverContent
        side="top"
        :side-offset="10"
        class="w-44 border-white/10 bg-zinc-950/95 p-1"
        @pointer-down-outside="(e) => preventSelfDismiss(e, alignBtnRef)"
      >
        <button
          v-for="target in alignTargets"
          :key="target"
          type="button"
          class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-zinc-200 transition-colors hover:bg-white/10"
          @click="
            () => {
              settingsStore.requestPreviewAlign(target)
              activePopover = null
            }
          "
        >
          <span>{{ t(`preview.align.${target}`) }}</span>
          <Kbd v-if="target === 'center' && showShortcuts" keys="C" />
        </button>
      </PopoverContent>
    </Popover>

    <Popover :open="activePopover === 'reset'" @update:open="(v) => setPopoverOpen('reset', v)">
      <PopoverAnchor :reference="resetBtnRef ?? undefined" />
      <PopoverContent
        side="top"
        :side-offset="10"
        class="w-64 border-white/10 bg-zinc-950/95 p-3"
        @pointer-down-outside="(e) => preventSelfDismiss(e, resetBtnRef)"
      >
        <div class="flex flex-col gap-2.5">
          <div class="flex flex-col gap-1">
            <p class="text-xs font-semibold text-zinc-100">
              {{ t('preview.tools.resetConfirmTitle') }}
            </p>
            <p class="text-[11px] leading-relaxed text-zinc-400">
              {{ t('preview.tools.resetConfirmDesc') }}
            </p>
          </div>
          <div class="flex items-center justify-end gap-1.5">
            <Button variant="ghost" size="sm" class="h-7 text-xs" @click="activePopover = null">
              {{ t('preview.tools.cancel') }}
            </Button>
            <Button variant="destructive" size="sm" class="h-7 text-xs" @click="confirmResetStyle">
              {{ t('preview.tools.resetConfirmAction') }}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>

<style scoped>
.toolbar-btn {
  display: inline-flex;
  height: 2rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  color: rgb(212 212 216);
  transition:
    background-color 150ms cubic-bezier(0.23, 1, 0.32, 1),
    color 150ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 120ms cubic-bezier(0.23, 1, 0.32, 1);
}

.toolbar-btn:hover {
  background-color: rgb(255 255 255 / 0.1);
  color: rgb(255 255 255);
}

.toolbar-btn:active {
  transform: scale(0.95);
}
</style>
