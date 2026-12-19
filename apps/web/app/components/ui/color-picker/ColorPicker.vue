<script setup lang="ts">
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { createReusableTemplate, useMediaQuery } from '@vueuse/core'
import { X } from 'lucide-vue-next'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'
import tinycolor from 'tinycolor2'
import type { HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ColorPickerAlpha,
  ColorPickerEyeDropper,
  ColorPickerHue,
  ColorPickerInputs,
  ColorPickerPresets,
  ColorPickerSaturation,
} from '.'

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    modelValue?: string
    id?: string
    class?: HTMLAttributes['class']
    showPresets?: boolean
    showPipette?: boolean
    showCopy?: boolean
    allowAlpha?: boolean
    showValue?: boolean
    outputFormat?: 'hex8' | 'hex' | 'rgb' | 'hsl' | 'auto'
  }>(),
  {
    modelValue: '#ffffff',
    showPresets: true,
    showPipette: true,
    showCopy: true,
    allowAlpha: true,
    outputFormat: 'auto',
  },
)
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const { t } = useI18n()
const mobile = useMediaQuery('(max-width: 640px), (pointer: coarse)')
const [DefinePanel, Panel] = createReusableTemplate()
const [DefineTrigger, Trigger] = createReusableTemplate()
const sheetOpen = ref(false)
const sheetStyle = ref<{ maxHeight: string; bottom: string }>()
watch(mobile, () => {
  sheetOpen.value = false
})
watch(sheetOpen, (open, _, cleanup) => {
  const viewport = window.visualViewport
  if (!open || !viewport) return
  // On mobile the keyboard can shrink the visual viewport without changing dvh.
  function resize() {
    if (!viewport) return
    sheetStyle.value = {
      maxHeight: Math.floor(viewport.height * 0.92) + 'px',
      bottom: Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px',
    }
  }
  resize()
  function resizeKeyboard() {
    resize()
    nextTick(() => {
      const field = document.activeElement
      if (field instanceof HTMLInputElement && field.closest('.picker')) {
        field.scrollIntoView({ block: 'nearest' })
      }
    })
  }
  viewport.addEventListener('resize', resizeKeyboard)
  viewport.addEventListener('scroll', resize)
  cleanup(() => {
    viewport.removeEventListener('resize', resizeKeyboard)
    viewport.removeEventListener('scroll', resize)
  })
})
const format = ref<'hex' | 'rgb' | 'hsl'>('hex')
const hue = ref(0)
const saturation = ref(0)
const brightness = ref(1)
const alpha = ref(100)
const color = computed(() =>
  tinycolor({ h: hue.value, s: saturation.value, v: brightness.value, a: alpha.value / 100 }),
)
const hex = computed(() => color.value.toHexString())
const hexValue = computed(() =>
  props.outputFormat === 'hex8' || alpha.value < 100 ? color.value.toHex8String() : hex.value,
)

// Preserve the exact cursor position when the parent echoes a rounded color.
let pending: string | undefined
watch(
  () => props.modelValue,
  (value) => {
    const echo = value === pending
    pending = undefined
    if (echo) return
    const parsed = tinycolor(value)
    if (!parsed.isValid()) return
    setChannels(parsed)
    alpha.value = props.allowAlpha ? parsed.getAlpha() * 100 : 100
  },
  { immediate: true },
)

function setChannels(parsed: tinycolor.Instance) {
  const hsv = parsed.toHsv()
  if (hsv.s > 0) hue.value = hsv.h
  saturation.value = hsv.s
  brightness.value = hsv.v
}
function publish() {
  const output = props.outputFormat === 'auto' ? format.value : props.outputFormat
  const value =
    output === 'rgb'
      ? color.value.toRgbString()
      : output === 'hsl'
        ? color.value.toHslString()
        : hexValue.value
  if (value === props.modelValue && pending === undefined) return
  pending = value
  emit('update:modelValue', value)
}
function updateHSV(h: number, s: number, v: number) {
  hue.value = h
  saturation.value = s
  brightness.value = v
  publish()
}
function updateAlpha(value: number) {
  alpha.value = value
  publish()
}
function change(parsed: tinycolor.Instance, requestedHue?: number, includeAlpha = false) {
  if (includeAlpha && props.allowAlpha) alpha.value = parsed.getAlpha() * 100
  setChannels(parsed)
  if (requestedHue != null) hue.value = requestedHue
  publish()
}
function pick(value: string) {
  change(tinycolor(value))
}
</script>
<template>
  <DefineTrigger>
    <button
      :id="id"
      type="button"
      :aria-label="t('components.colorPicker') + ' ' + hexValue"
      :class="
        cn(
          'flex cursor-pointer items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-white',
          showValue
            ? 'h-9 w-full gap-2 border border-white/10 px-2 text-sm font-medium hover:bg-white/5 pointer-coarse:h-11'
            : 'size-5',
          props.class,
        )
      "
    >
      <span class="swatch size-5 shrink-0 rounded-[5px]" :style="{ '--color': hexValue }" />
      <span v-if="showValue" class="min-w-0 flex-1 text-left font-mono text-xs uppercase">{{
        hexValue
      }}</span>
    </button>
  </DefineTrigger>
  <DefinePanel>
    <div class="picker grid min-w-0 gap-3">
      <ColorPickerSaturation
        :saturation="saturation"
        :brightness="brightness"
        :hue="hue"
        @update="updateHSV"
      />
      <div class="flex items-center gap-3">
        <div class="grid min-w-0 flex-1">
          <ColorPickerHue :hue="hue" @update:hue="updateHSV($event, saturation, brightness)" />
          <ColorPickerAlpha
            v-if="allowAlpha"
            :alpha="alpha"
            :hex="hex"
            @update:alpha="updateAlpha"
          />
        </div>
        <ColorPickerEyeDropper v-if="showPipette" @pick-color="pick" />
      </div>
      <ColorPickerInputs
        v-model:format="format"
        :hex="hex"
        :alpha="alpha"
        :hue="hue"
        :allow-alpha="allowAlpha"
        :hex-value="hexValue"
        :show-copy="showCopy"
        @change="change"
        @update:alpha="updateAlpha"
      />
      <ColorPickerPresets v-if="showPresets" :selected-color="hex" @select="pick" />
    </div>
  </DefinePanel>
  <DialogRoot v-if="mobile" v-model:open="sheetOpen">
    <DialogTrigger as-child><Trigger /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/55" />
      <DialogContent
        :style="sheetStyle"
        :aria-describedby="undefined"
        class="sheet fixed bottom-0 left-1/2 z-50 max-h-[92dvh] w-full max-w-md -translate-x-1/2 overflow-y-auto overscroll-contain rounded-t-2xl border border-white/10 bg-[#111113] px-4 text-white shadow-2xl"
      >
        <div class="sticky top-0 z-10 mb-2 flex items-center justify-between bg-[#111113] py-1">
          <DialogTitle class="flex items-center gap-2 text-sm font-semibold"
            ><span class="swatch size-6 rounded-md" :style="{ '--color': hexValue }" />{{
              t('components.colorPicker')
            }}</DialogTitle
          >
          <DialogClose
            class="grid size-11 place-items-center"
            :aria-label="t('components.settings.close')"
            ><X class="size-5"
          /></DialogClose>
        </div>
        <Panel />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
  <Popover v-else>
    <PopoverTrigger as-child><Trigger /></PopoverTrigger>
    <PopoverContent
      side="left"
      :side-offset="10"
      :collision-padding="12"
      :aria-label="t('components.colorPicker')"
      class="max-h-[min(90dvh,var(--reka-popover-content-available-height))] w-[min(21rem,calc(100vw-24px))] overflow-y-auto overscroll-contain rounded-xl border-white/10 bg-[#111113] text-white shadow-2xl"
    >
      <Panel />
    </PopoverContent>
  </Popover>
</template>
<style scoped>
.swatch {
  background:
    linear-gradient(var(--color), var(--color)),
    repeating-conic-gradient(#888 0 25%, #ddd 0 50%) 0 0/8px 8px;
  box-shadow: inset 0 0 0 1px #ffffff26;
}
.sheet {
  padding-bottom: calc(1rem + env(safe-area-inset-bottom));
  scroll-padding-block: 4rem 1rem;
}
@media (prefers-reduced-motion: no-preference) {
  .sheet[data-state='open'] {
    animation: rise 210ms var(--ease-config);
  }
  .sheet[data-state='closed'] {
    animation: rise 150ms ease-out reverse;
  }
  @keyframes rise {
    from {
      transform: translateY(32px);
      opacity: 0;
    }
  }
}
.picker :deep(.action) {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #ffffff0d;
  cursor: pointer;
}
.picker :deep(.action:hover) {
  background: #ffffff1a;
}
.picker :deep(.color-range) {
  appearance: none;
  width: 100%;
  height: 32px;
  cursor: pointer;
  touch-action: none;
  background: transparent;
}
.picker :deep(.color-range::-webkit-slider-runnable-track) {
  background: var(--track);
  height: 12px;
  border-radius: 20px;
}
.picker :deep(.color-range::-moz-range-track) {
  background: var(--track);
  height: 12px;
  border-radius: 20px;
}
.picker :deep(.color-range::-webkit-slider-thumb) {
  appearance: none;
  width: 20px;
  height: 20px;
  border: 3px solid white;
  box-shadow: 0 1px 5px #0009;
  border-radius: 50%;
  margin-top: -4px;
}
.picker :deep(.color-range::-moz-range-thumb) {
  width: 14px;
  height: 14px;
  background: transparent;
  border: 3px solid white;
  box-shadow: 0 1px 5px #0009;
  border-radius: 50%;
}
@media (pointer: coarse), (max-width: 640px) {
  .picker :deep(.color-range) {
    height: 44px;
  }
  .picker :deep(.action) {
    width: 44px;
    height: 44px;
  }
}
</style>
