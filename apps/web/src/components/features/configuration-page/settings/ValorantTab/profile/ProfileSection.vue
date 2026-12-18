<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Eye, EyeOff } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

defineProps<{
  id: string
  label: string
  placeholder: string
  disabled?: boolean
  password?: boolean
  actionLabel: string
  actionDisabled?: boolean
}>()
defineEmits<{ action: [] }>()
const value = defineModel<string>({ required: true })
const { t } = useI18n()
const revealed = ref(false)
const visibilityLabel = computed(() =>
  revealed.value ? t('components.settings.hideKey') : t('components.settings.showKey'),
)
const iconClass = 'size-8 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors'
</script>

<template>
  <div class="flex min-w-0 flex-col gap-2">
    <Label :for="id" class="text-sm font-medium text-zinc-200">{{ label }}</Label>
    <div
      class="flex h-10 items-center rounded-lg border border-white/10 bg-[#09090b] pr-1 pl-3 transition-colors focus-within:border-white/40"
    >
      <input
        :id="id"
        v-model="value"
        :disabled="disabled"
        :type="password && !revealed ? 'password' : 'text'"
        :placeholder="placeholder"
        autocomplete="off"
        spellcheck="false"
        class="h-full min-w-0 flex-1 bg-transparent pr-1 text-sm text-white outline-none placeholder:text-zinc-500 disabled:opacity-50"
      />
      <Tooltip v-if="password">
        <TooltipTrigger as-child>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :class="iconClass"
            :aria-label="visibilityLabel"
            :aria-controls="id"
            @click="revealed = !revealed"
          >
            <EyeOff v-if="revealed" aria-hidden="true" />
            <Eye v-else aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{{ visibilityLabel }}</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :class="iconClass"
            :disabled="actionDisabled"
            :aria-label="actionLabel"
            @click="$emit('action')"
          >
            <slot />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{{ actionLabel }}</TooltipContent>
      </Tooltip>
    </div>
  </div>
</template>
