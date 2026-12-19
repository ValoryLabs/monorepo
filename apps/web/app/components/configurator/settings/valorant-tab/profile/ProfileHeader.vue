<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <div class="flex flex-col gap-1">
    <h3 class="text-base font-semibold">
      {{ t('components.settings.tabs.valorant.sections.profile.title') }}
    </h3>
    <p class="text-sm text-zinc-400">
      {{ t('components.settings.tabs.valorant.sections.profile.description') }}
    </p>
  </div>
</template>
