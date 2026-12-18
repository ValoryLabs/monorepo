<script setup lang="ts">
import { useI18n } from 'vue-i18n'

defineProps<{ titleId: string }>()
const { t } = useI18n()
</script>

<template>
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div class="flex min-w-[min(100%,14rem)] flex-1 flex-col gap-1">
      <h3 :id="titleId" class="text-base font-semibold">
        {{ t('components.settings.tabs.valorant.sections.preview.title') }}
      </h3>
      <p class="text-sm text-zinc-400">
        {{ t('components.settings.tabs.valorant.sections.preview.description') }}
      </p>
    </div>
    <slot />
  </div>
</template>
