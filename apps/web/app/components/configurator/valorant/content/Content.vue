<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { useSettingsStore } from '@/stores'
import { Hand } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { Panel, Preview } from '.'
import Overlay from '../Overlay.vue'

const { t } = useI18n()

const settingsStore = useSettingsStore()
const { configuratorActive, previewDraggable, previewImage, overlayDimensions } =
  storeToRefs(settingsStore)

const position = reactive({ x: 0, y: 0 })
const startPos = reactive({ x: 0, y: 0 })
const mouseStartPos = reactive({ x: 0, y: 0 })
const isDragging = ref(false)
const fit = ref(1)

const containerRef = ref<HTMLElement | null>(null)
const previewRef = ref<HTMLElement | null>(null)

const updateOverlayDimensions = () => {
  if (!previewRef.value) return

  const rect = previewRef.value.getBoundingClientRect()

  overlayDimensions.value = `${Math.round(rect.width)} x ${Math.round(rect.height + 20)}`
}

const startDrag = (event: MouseEvent) => {
  if (!previewRef.value || !containerRef.value || !configuratorActive.value) return

  event.preventDefault()
  isDragging.value = true

  mouseStartPos.x = event.clientX
  mouseStartPos.y = event.clientY

  startPos.x = position.x
  startPos.y = position.y

  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)

  document.body.style.userSelect = 'none'
}

const onDrag = (event: MouseEvent) => {
  if (!isDragging.value || !containerRef.value || !previewRef.value) return

  event.preventDefault()

  const deltaX = event.clientX - mouseStartPos.x
  const deltaY = event.clientY - mouseStartPos.y

  movePreview(startPos.x + deltaX, startPos.y + deltaY)
}

const stopDrag = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)

  document.body.style.userSelect = ''
}

// Keep the drag offset relative to the center as the sidebars resize.
const movePreview = (x: number, y: number) => {
  if (!containerRef.value || !previewRef.value) return
  const limitX = Math.max(0, (containerRef.value.clientWidth - previewRef.value.offsetWidth) / 2)
  const limitY = Math.max(0, (containerRef.value.clientHeight - previewRef.value.offsetHeight) / 2)
  position.x = Math.max(-limitX, Math.min(x, limitX))
  position.y = Math.max(-limitY, Math.min(y, limitY))
}

const resizeObserver = new ResizeObserver((entries) => {
  if (entries.some((entry) => entry.target === previewRef.value)) updateOverlayDimensions()
  if (previewRef.value && containerRef.value) {
    fit.value = Math.min(
      1,
      (containerRef.value.clientWidth - 16) / previewRef.value.offsetWidth,
      (containerRef.value.clientHeight - 16) / previewRef.value.offsetHeight,
    )
  }
  if (!isDragging.value) movePreview(position.x, position.y)
})

onMounted(() => {
  if (previewRef.value) resizeObserver.observe(previewRef.value)
  if (containerRef.value) resizeObserver.observe(containerRef.value)
})

onBeforeUnmount(() => {
  if (isDragging.value) stopDrag()
  resizeObserver.disconnect()
})
</script>

<template>
  <div class="flex-1 p-6 max-[900px]:h-[26dvh] max-[900px]:flex-none max-[900px]:p-2">
    <div
      class="relative size-full bg-center rounded-xl overflow-hidden border border-white/10 shadow-2xl"
      :class="{
        'bg-[#040404] bg-[radial-gradient(#1a1a1a_2px,transparent_1px)] bg-[size:25px_25px]':
          previewImage === 'none',
        'bg-cover': previewImage !== 'none',
      }"
      :style="
        previewImage !== 'none' ? { backgroundImage: `url(/previews/${previewImage}.webp)` } : {}
      "
      ref="containerRef"
    >
      <Preview class="max-[900px]:hidden" />
      <div
        class="absolute top-1/2 left-1/2 w-max -translate-1/2"
        ref="previewRef"
        :style="{
          transform: `translate(${position.x}px, ${position.y}px)`,
          cursor: isDragging ? 'grabbing' : 'grab',
        }"
        @mousedown="startDrag"
      >
        <div :style="{ transform: `scale(${fit})` }">
          <Overlay v-if="configuratorActive" />
        </div>
      </div>

      <Transition
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
        enter-active-class="motion-safe:transition-opacity motion-safe:duration-180"
        leave-active-class="motion-safe:transition-opacity motion-safe:duration-180"
      >
        <div
          v-if="!configuratorActive"
          class="absolute top-0 left-0 z-50 flex h-full w-full items-center justify-center bg-black/50 text-center font-medium whitespace-pre-line backdrop-blur-md"
        >
          {{ t('preview.main') }}
        </div>
      </Transition>
      <Transition
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
        enter-active-class="motion-safe:transition-opacity motion-safe:duration-180"
        leave-active-class="motion-safe:transition-opacity motion-safe:duration-180"
      >
        <div
          v-if="previewDraggable && configuratorActive"
          class="absolute top-0 left-0 z-50 flex h-full w-full items-center justify-center bg-black/50 backdrop-blur-md max-[900px]:hidden"
        >
          <div class="flex flex-col items-center gap-4">
            <Hand class="size-10" />
            <span class="text-center font-bold whitespace-pre-line">
              {{ t('preview.drag.title') }}
            </span>
            <span class="text-center text-sm whitespace-pre-line">
              {{ t('preview.drag.description') }}
            </span>
            <Button @click="previewDraggable = false">
              {{ t('preview.drag.continue') }}
            </Button>
          </div>
        </div>
      </Transition>

      <Panel class="max-[900px]:hidden" />
    </div>
  </div>
</template>
