<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    disabled?: boolean
    id?: string
  }>(),
  {
    disabled: false,
    id: () => `ui-switch-${Math.random().toString(36).slice(2, 9)}`,
  },
)

const modelValue = defineModel<boolean>({
  default: false,
})

function updateValue() {
  if (!props.disabled) {
    modelValue.value = !modelValue.value
  }
}
</script>

<template>
  <button
    :id="id"
    type="button"
    role="switch"
    :aria-checked="!modelValue"
    class="toggle relative isolate inline-flex h-8 min-w-24 cursor-pointer items-center rounded-md border border-white/10 p-[3px] text-xs hover:border-white/15 hover:bg-white/5 disabled:cursor-default disabled:opacity-50"
    :disabled="disabled"
    @click="updateValue"
  >
    <span class="w-1/2" :class="modelValue ? 'text-[#eeeeee4d]' : 'text-black'">ON</span>
    <span class="w-1/2" :class="modelValue ? 'text-black' : 'text-[#eeeeee4d]'">OFF</span>
  </button>
</template>

<style scoped>
.toggle::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 3px auto 3px 3px;
  width: calc(50% - 3px);
  border-radius: 4px;
  background: #eee;
}
.toggle[aria-checked='false']::before {
  transform: translateX(100%);
}
@media (prefers-reduced-motion: no-preference) {
  .toggle:not(:focus-visible)::before {
    transition: transform 170ms var(--ease-config);
  }
  .toggle:not(:focus-visible) span {
    transition: color 130ms ease-out;
  }
  .toggle {
    transition:
      opacity 140ms,
      scale 120ms var(--ease-config);
  }
  .toggle:enabled:active:not(:focus-visible) {
    scale: 0.975;
  }
}
</style>
