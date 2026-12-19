<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import { Check, Copy } from 'lucide-vue-next'
import tinycolor from 'tinycolor2'

const props = defineProps<{
  hex: string
  hexValue: string
  alpha: number
  allowAlpha: boolean
  showCopy: boolean
  hue: number
}>()
const format = defineModel<'hex' | 'rgb' | 'hsl'>('format', { required: true })
const emit = defineEmits<{
  change: [color: tinycolor.Instance, hue?: number, includeAlpha?: boolean]
  'update:alpha': [value: number]
}>()
const { copy, copied } = useClipboard({ legacy: true })
const color = computed(() => tinycolor(props.hex).setAlpha(props.alpha / 100))
const channels = computed(() => {
  if (format.value === 'hex') return []
  if (format.value === 'rgb') {
    const { r, g, b } = color.value.toRgb()
    return [
      { key: 'R', value: r },
      { key: 'G', value: g },
      { key: 'B', value: b },
    ]
  }
  const { s, l } = color.value.toHsl()
  return [
    { key: 'H', value: Math.round(props.hue) },
    { key: 'S', value: Math.round(s * 100) },
    { key: 'L', value: Math.round(l * 100) },
  ]
})
const copyValue = computed(() => {
  if (format.value === 'rgb') return color.value.toRgbString()
  if (format.value === 'hsl') return color.value.toHslString()
  return props.hexValue
})
function commit(event: Event, key: string) {
  const input = event.target as HTMLInputElement
  const value = input.value.trim()
  if (key === 'hex') {
    if (/^#?([\da-f]{3}|[\da-f]{6})$/i.test(value)) emit('change', tinycolor(value))
    else if (props.allowAlpha && /^#?([\da-f]{4}|[\da-f]{8})$/i.test(value)) {
      emit('change', tinycolor(value), undefined, true)
    }
  } else if (/^\d+$/.test(value)) {
    const max = key === 'A' ? 100 : format.value === 'rgb' ? 255 : key === 'H' ? 360 : 100
    const n = Math.min(max, Number(value))
    if (key === 'A') emit('update:alpha', n)
    else if (format.value === 'rgb') {
      const { r, g, b } = color.value.toRgb()
      emit('change', tinycolor({ r, g, b, [key.toLowerCase()]: n }))
    } else {
      const { s, l } = color.value.toHsl()
      const h = key === 'H' ? n : props.hue
      emit(
        'change',
        tinycolor({ h, s: key === 'S' ? n / 100 : s, l: key === 'L' ? n / 100 : l }),
        h,
      )
    }
  }
  nextTick(() => {
    if (key === 'hex') input.value = props.hex
    else if (key === 'A') input.value = String(Math.round(props.alpha))
    else input.value = String(channels.value.find((channel) => channel.key === key)?.value ?? '')
  })
}
function reveal(event: FocusEvent) {
  const field = event.target as HTMLInputElement
  field.select()
  field.scrollIntoView({ block: 'nearest' })
}
function blur(event: KeyboardEvent) {
  if (event.target instanceof HTMLInputElement) event.target.blur()
}
</script>
<template>
  <div class="flex items-center gap-2">
    <div class="grid flex-1 grid-cols-3 gap-1 rounded-lg bg-white/5 p-1">
      <button
        v-for="option in ['hex', 'rgb', 'hsl'] as const"
        :key="option"
        type="button"
        :aria-pressed="format === option"
        class="h-8 cursor-pointer rounded-md text-xs font-medium text-white/55 uppercase transition-colors hover:text-white aria-pressed:bg-white/12 aria-pressed:text-white pointer-coarse:h-10"
        @click="format = option"
      >
        {{ option }}
      </button>
    </div>
    <button v-if="showCopy" type="button" class="action" aria-label="Copy" @click="copy(copyValue)">
      <Check v-if="copied" class="size-4 text-emerald-300" /><Copy v-else class="size-4" />
    </button>
  </div>
  <div class="flex gap-1.5" @focusin="reveal">
    <label v-if="format === 'hex'" class="channel"
      ><span>HEX</span
      ><input
        :value="hex"
        maxlength="9"
        spellcheck="false"
        autocapitalize="off"
        class="uppercase"
        @change="commit($event, 'hex')"
        @keydown.enter.prevent="blur"
    /></label>
    <label v-for="{ value, key } in channels" :key="key" class="channel"
      ><span>{{ key }}</span
      ><input
        maxlength="3"
        inputmode="numeric"
        :value="value"
        @change="commit($event, key)"
        @keydown.enter.prevent="blur"
    /></label>
    <label v-if="allowAlpha" class="channel max-w-16"
      ><span>A%</span
      ><input
        maxlength="3"
        inputmode="numeric"
        :value="Math.round(alpha)"
        @change="commit($event, 'A')"
        @keydown.enter.prevent="blur"
    /></label>
  </div>
</template>
<style scoped>
.channel {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  padding: 0 7px;
  height: 38px;
  border: 1px solid #ffffff20;
  border-radius: 7px;
  background: #ffffff04;
}
.channel:focus-within {
  border-color: #ffffff80;
}
.channel span {
  font-size: 10px;
  color: #aaa;
}
input {
  min-width: 0;
  width: 100%;
  text-align: center;
  outline: none;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
@media (pointer: coarse), (max-width: 640px) {
  .channel {
    height: 44px;
    padding: 0 4px;
  }
  input {
    font-size: 16px;
  }
}
</style>
