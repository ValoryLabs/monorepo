<script setup lang="ts">
import {
  getPreviewSurfaceClass,
  getPreviewSurfaceStyle,
  type PreviewAlignTarget,
} from '@/constants/valorantPreview'
import { useSettingsStore, useValorantOverlayStore } from '@/stores'
import { Hand, ImagePlus } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { Panel, Preview } from '.'
import Overlay from '../Overlay.vue'

const { t } = useI18n()

const settingsStore = useSettingsStore()
const valorantOverlayStore = useValorantOverlayStore()
const {
  configuratorActive,
  previewDraggable,
  previewImage,
  previewZoom,
  previewGrid,
  previewFrame16x9,
  previewEffectiveScale,
  customPreviewUrl,
  isPreviewFullscreen,
  previewAlignRequest,
  overlayDimensions,
} = storeToRefs(settingsStore)
const { overlayStyle } = storeToRefs(valorantOverlayStore)

const SNAP_THRESHOLD = 10
const GRID_STEP = 48
const SAFE_ZONE_RATIO = 0.06
const EDGE_MARGIN = 24

const position = reactive({ x: 0, y: 0 })
const startPos = reactive({ x: 0, y: 0 })
const pointerStart = reactive({ x: 0, y: 0 })
const isDragging = ref(false)
const isAnimatingPosition = ref(false)
const isDropActive = ref(false)
const activePointerId = ref<number | null>(null)
const snapGuide = reactive<{ x: string | null; y: string | null }>({ x: null, y: null })
const fitScale = ref(1)

const stageRef = ref<HTMLElement | null>(null)
const previewRef = ref<HTMLElement | null>(null)
const outerRef = ref<HTMLElement | null>(null)
const frameSize = reactive({ width: 0, height: 0 })

let snapTimer: ReturnType<typeof setTimeout> | null = null
let fileDragDepth = 0

const effectiveScale = computed(() =>
  previewZoom.value === 'fit' ? fitScale.value : previewZoom.value,
)

watch(
  effectiveScale,
  (val) => {
    previewEffectiveScale.value = Number(val.toFixed(3))
  },
  { immediate: true },
)

const surfaceClass = computed(() => getPreviewSurfaceClass(previewImage.value))
const surfaceStyle = computed(() => getPreviewSurfaceStyle(previewImage.value, customPreviewUrl.value))

const stageFrameStyle = computed(() => {
  if (!previewFrame16x9.value || !frameSize.width || !frameSize.height) return {}
  return {
    width: `${frameSize.width}px`,
    height: `${frameSize.height}px`,
  }
})

const getMeasureElement = (): HTMLElement | null =>
  previewRef.value?.querySelector<HTMLElement>('[data-overlay-measure]') ?? previewRef.value

const updateOverlayDimensions = () => {
  const target = getMeasureElement()
  if (!target) return
  const width = Math.round(target.offsetWidth)
  const height = Math.round(target.offsetHeight)
  if (width > 0 && height > 0) {
    overlayDimensions.value = `${width} x ${height}`
  }
}

const updateFrameAndFit = () => {
  if (outerRef.value && previewFrame16x9.value) {
    const padX = 24
    const padY = 24
    const maxW = Math.max(240, outerRef.value.clientWidth - padX)
    const maxH = Math.max(135, outerRef.value.clientHeight - padY)
    const targetW = Math.min(maxW, maxH * (16 / 9))
    const targetH = targetW * (9 / 16)
    frameSize.width = Math.round(targetW)
    frameSize.height = Math.round(targetH)
  }

  if (stageRef.value && previewRef.value) {
    const unscaledW = Math.max(1, previewRef.value.offsetWidth)
    const unscaledH = Math.max(1, previewRef.value.offsetHeight)
    const availW = Math.max(100, stageRef.value.clientWidth - 40)
    const availH = Math.max(60, stageRef.value.clientHeight - 96)
    fitScale.value = Math.max(0.25, Math.min(1, availW / unscaledW, availH / unscaledH))
  }
}

const getLimits = () => {
  if (!stageRef.value || !previewRef.value) return { limitX: 0, limitY: 0 }
  const scaledW = previewRef.value.offsetWidth * effectiveScale.value
  const scaledH = previewRef.value.offsetHeight * effectiveScale.value
  return {
    limitX: Math.max(0, (stageRef.value.clientWidth - scaledW) / 2),
    limitY: Math.max(0, (stageRef.value.clientHeight - scaledH) / 2),
  }
}

const snapAxis = (
  value: number,
  limit: number,
  stageSize: number,
  scaledSize: number,
): { value: number; guide: string | null } => {
  const safeOffset = Math.max(0, (stageSize * (1 - SAFE_ZONE_RATIO * 2) - scaledSize) / 2)
  const safePct = `${SAFE_ZONE_RATIO * 100}%`
  const safeEndPct = `${(1 - SAFE_ZONE_RATIO) * 100}%`

  // Structural guides take priority over the background grid.
  const targets: Array<{ pos: number; guide: string }> = [
    { pos: 0, guide: '50%' },
    { pos: -safeOffset, guide: safePct },
    { pos: safeOffset, guide: safeEndPct },
    { pos: -limit, guide: '0px' },
    { pos: limit, guide: '100%' },
  ]

  let best: { pos: number; guide: string; dist: number } | null = null
  for (const target of targets) {
    const dist = Math.abs(value - target.pos)
    if (dist <= SNAP_THRESHOLD && (!best || dist < best.dist)) {
      best = { ...target, dist }
    }
  }
  if (best) return { value: best.pos, guide: best.guide }

  // Always snap to the exact visible 48px grid lines (relative to stage center)
  // using the overlay's leading (left/top) edge so it locks flush onto grid cells.
  const halfSize = scaledSize / 2
  const snappedStartFromCenter = Math.round((value - halfSize) / GRID_STEP) * GRID_STEP
  const snappedPos = snappedStartFromCenter + halfSize

  if (Math.abs(snappedPos) <= limit) {
    return {
      value: snappedPos,
      guide: `${Math.round(stageSize / 2 + snappedStartFromCenter)}px`,
    }
  }

  const clamped = Math.max(-limit, Math.min(value, limit))
  return {
    value: clamped,
    guide: clamped === -limit ? '0px' : clamped === limit ? '100%' : null,
  }
}

const movePreview = (x: number, y: number, allowSnap = false) => {
  const { limitX, limitY } = getLimits()
  let nextX = Math.max(-limitX, Math.min(x, limitX))
  let nextY = Math.max(-limitY, Math.min(y, limitY))
  let guideX: string | null = null
  let guideY: string | null = null

  if (allowSnap && previewGrid.value && stageRef.value && previewRef.value) {
    const snappedX = snapAxis(
      nextX,
      limitX,
      stageRef.value.clientWidth,
      previewRef.value.offsetWidth * effectiveScale.value,
    )
    const snappedY = snapAxis(
      nextY,
      limitY,
      stageRef.value.clientHeight,
      previewRef.value.offsetHeight * effectiveScale.value,
    )
    nextX = snappedX.value
    guideX = snappedX.guide
    nextY = snappedY.value
    guideY = snappedY.guide
  }

  snapGuide.x = guideX
  snapGuide.y = guideY
  position.x = Math.max(-limitX, Math.min(nextX, limitX))
  position.y = Math.max(-limitY, Math.min(nextY, limitY))
}

const alignTo = (target: PreviewAlignTarget) => {
  const { limitX, limitY } = getLimits()
  const edgeX = Math.max(0, limitX - EDGE_MARGIN)
  const edgeY = Math.max(0, limitY - EDGE_MARGIN)
  isAnimatingPosition.value = true
  switch (target) {
    case 'center':
      position.x = 0
      position.y = 0
      break
    case 'top_left':
      position.x = -edgeX
      position.y = -edgeY
      break
    case 'top_right':
      position.x = edgeX
      position.y = -edgeY
      break
    case 'bottom_left':
      position.x = -edgeX
      position.y = edgeY
      break
    case 'bottom_right':
      position.x = edgeX
      position.y = edgeY
      break
  }
  if (snapTimer) clearTimeout(snapTimer)
  snapTimer = setTimeout(() => {
    isAnimatingPosition.value = false
  }, 220)
}

const startDrag = (event: PointerEvent) => {
  if (event.button !== 0 || !previewRef.value || !stageRef.value) return
  if (activePointerId.value !== null) return

  event.preventDefault()
  activePointerId.value = event.pointerId
  isDragging.value = true
  isAnimatingPosition.value = false
  pointerStart.x = event.clientX
  pointerStart.y = event.clientY
  startPos.x = position.x
  startPos.y = position.y

  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  if (previewDraggable.value) {
    previewDraggable.value = false
  }
}

const onDrag = (event: PointerEvent) => {
  if (!isDragging.value || event.pointerId !== activePointerId.value) return
  event.preventDefault()
  const deltaX = event.clientX - pointerStart.x
  const deltaY = event.clientY - pointerStart.y
  movePreview(startPos.x + deltaX, startPos.y + deltaY, true)
}

const stopDrag = (event: PointerEvent) => {
  if (event.pointerId !== activePointerId.value) return
  isDragging.value = false
  activePointerId.value = null
  snapGuide.x = null
  snapGuide.y = null
}

const handleCanvasDoubleClick = (event: MouseEvent) => {
  if (previewRef.value?.contains(event.target as Node)) return
  alignTo('center')
}

const handleFileDragEnter = (event: DragEvent) => {
  if (!event.dataTransfer?.types.includes('Files')) return
  fileDragDepth += 1
  isDropActive.value = true
}

const handleFileDragOver = (event: DragEvent) => {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
}

const handleFileDragLeave = () => {
  fileDragDepth = Math.max(0, fileDragDepth - 1)
  if (fileDragDepth === 0) isDropActive.value = false
}

const handleFileDrop = (event: DragEvent) => {
  event.preventDefault()
  fileDragDepth = 0
  isDropActive.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('image/')) {
    settingsStore.setCustomPreviewFile(file)
  }
}

const nudge = (dx: number, dy: number) => {
  isAnimatingPosition.value = false
  movePreview(position.x + dx, position.y + dy, false)
}

defineExpose({ alignTo, nudge })

const resizeObserver = new ResizeObserver(() => {
  updateFrameAndFit()
  updateOverlayDimensions()
  if (!isDragging.value) movePreview(position.x, position.y, false)
})

watch(previewAlignRequest, (req) => {
  if (req) alignTo(req.target)
})

watch([previewFrame16x9, previewZoom, overlayStyle, isPreviewFullscreen], async () => {
  await nextTick()
  updateFrameAndFit()
  updateOverlayDimensions()
  movePreview(position.x, position.y, false)
})

watch(previewEffectiveScale, () => {
  if (!isDragging.value) movePreview(position.x, position.y, false)
})

onMounted(async () => {
  if (outerRef.value) resizeObserver.observe(outerRef.value)
  if (stageRef.value) resizeObserver.observe(stageRef.value)
  if (previewRef.value) resizeObserver.observe(previewRef.value)
  await nextTick()
  updateFrameAndFit()
  updateOverlayDimensions()
  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => {
      updateFrameAndFit()
      updateOverlayDimensions()
    })
  }
})

onBeforeUnmount(() => {
  if (snapTimer) clearTimeout(snapTimer)
  resizeObserver.disconnect()
})
</script>

<template>
  <div
    ref="outerRef"
    class="relative flex flex-1 items-center justify-center"
    :class="
      isPreviewFullscreen
        ? 'h-dvh w-dvw p-0'
        : 'p-4 max-[900px]:h-[28dvh] max-[900px]:flex-none max-[900px]:p-2'
    "
    @dragenter="handleFileDragEnter"
    @dragover="handleFileDragOver"
    @dragleave="handleFileDragLeave"
    @drop="handleFileDrop"
  >
    <div
      ref="stageRef"
      class="relative overflow-hidden transition-[border-color] duration-150"
      :class="[
        surfaceClass,
        previewFrame16x9 ? 'shrink-0' : 'size-full',
        isPreviewFullscreen
          ? previewFrame16x9
            ? 'rounded-xl border border-white/10 shadow-2xl'
            : 'rounded-none border-0 shadow-none'
          : 'rounded-xl border border-white/10 shadow-2xl',
        isDropActive && 'border-dashed border-white/60',
      ]"
      :style="[surfaceStyle, stageFrameStyle]"
      @dblclick="handleCanvasDoubleClick"
    >
      <!-- Optional grid & OBS safe-zone guides -->
      <div
        v-if="previewGrid"
        class="pointer-events-none absolute inset-0 z-10"
        aria-hidden="true"
      >
        <div
          class="absolute inset-0 opacity-45"
          :style="{
            backgroundImage:
              'linear-gradient(to right, rgba(255, 255, 255, 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.09) 1px, transparent 1px)',
            backgroundSize: `${GRID_STEP}px ${GRID_STEP}px`,
            backgroundPosition: `calc(50% + ${GRID_STEP / 2}px) calc(50% + ${GRID_STEP / 2}px)`,
          }"
        />
        <div class="absolute inset-[6%] rounded border border-dashed border-white/15" />
        <div class="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-white/10" />
        <div class="absolute right-0 left-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />
      </div>

      <!-- Active snap hairlines -->
      <div
        v-if="snapGuide.x"
        class="pointer-events-none absolute top-0 bottom-0 z-20 w-px -translate-x-1/2 bg-cyan-400/90"
        :style="{ left: snapGuide.x }"
        aria-hidden="true"
      />
      <div
        v-if="snapGuide.y"
        class="pointer-events-none absolute right-0 left-0 z-20 h-px -translate-y-1/2 bg-cyan-400/90"
        :style="{ top: snapGuide.y }"
        aria-hidden="true"
      />

      <!-- Top status pill -->
      <Preview class="max-[900px]:hidden" />

      <!-- Draggable overlay -->
      <div
        ref="previewRef"
        class="absolute top-1/2 left-1/2 z-30 w-max -translate-1/2 touch-none select-none"
        :style="{
          transform: `translate(${position.x}px, ${position.y}px) scale(${effectiveScale})`,
          transformOrigin: 'center center',
          cursor: isDragging ? 'grabbing' : 'grab',
          transition: isAnimatingPosition
            ? 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)'
            : 'none',
        }"
        @pointerdown="startDrag"
        @pointermove="onDrag"
        @pointerup="stopDrag"
        @pointercancel="stopDrag"
      >
        <Overlay />
      </div>

      <!-- Non-blocking demo banner before profile setup -->
      <div
        v-if="!configuratorActive"
        class="pointer-events-none absolute top-3 left-3 z-40 inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-950/75 px-3 py-1.5 text-xs font-medium text-zinc-200 shadow-lg backdrop-blur-md max-[900px]:hidden"
      >
        <span class="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
        <span>{{ t('preview.demoBanner') }}</span>
      </div>

      <!-- Light non-blocking drag onboarding pill -->
      <Transition
        enter-from-class="opacity-0 translate-y-2"
        leave-to-class="opacity-0 translate-y-2"
        enter-active-class="motion-safe:transition-[opacity,transform] motion-safe:duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
        leave-active-class="motion-safe:transition-[opacity,transform] motion-safe:duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
      >
        <div
          v-if="previewDraggable && configuratorActive"
          class="absolute bottom-14 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/12 bg-zinc-950/85 px-3.5 py-1.5 text-xs text-zinc-200 shadow-xl backdrop-blur-md max-[900px]:hidden"
        >
          <Hand class="size-3.5 text-zinc-400" aria-hidden="true" />
          <span class="whitespace-nowrap">{{ t('preview.drag.hint') }}</span>
          <button
            type="button"
            class="cursor-pointer rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white transition-colors hover:bg-white/20 active:scale-[0.96]"
            @click="previewDraggable = false"
          >
            {{ t('preview.drag.gotIt') }}
          </button>
        </div>
      </Transition>

      <!-- Drag-and-drop custom screenshot overlay -->
      <Transition
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
        enter-active-class="motion-safe:transition-opacity motion-safe:duration-150"
        leave-active-class="motion-safe:transition-opacity motion-safe:duration-150"
      >
        <div
          v-if="isDropActive"
          class="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center gap-2 bg-zinc-950/75 text-white backdrop-blur-sm"
        >
          <ImagePlus class="size-8 opacity-90" :stroke-width="1.6" aria-hidden="true" />
          <span class="text-sm font-medium">{{ t('preview.dropImage') }}</span>
        </div>
      </Transition>

      <!-- Bottom floating toolbar -->
      <Panel class="max-[900px]:hidden" />
    </div>
  </div>
</template>

<style scoped>
.preview-checkerboard {
  background-color: #16171b;
  background-image:
    linear-gradient(45deg, #22242a 25%, transparent 25%),
    linear-gradient(-45deg, #22242a 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #22242a 75%),
    linear-gradient(-45deg, transparent 75%, #22242a 75%);
  background-size: 24px 24px;
  background-position:
    0 0,
    0 12px,
    12px -12px,
    -12px 0;
}
</style>
