<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { useSettingsStore, useValorantOverlayStore } from '@/stores'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import ConfigurationFields from './ConfigurationFields.vue'

const settingsStore = useSettingsStore()
const { configuratorActive, settingsActive } = storeToRefs(settingsStore)

const { t } = useI18n()

const overlaySettingsStore = useValorantOverlayStore()
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="z-20 flex flex-col gap-2 pb-5">
      <div class="inline-flex items-center justify-between">
        <span class="title">{{ t('sidebar.configuration.title') }}</span>
        <Button
          v-if="configuratorActive"
          @click="overlaySettingsStore.reset"
          variant="ghost"
          size="sm"
        >
          {{ t('components.shortcuts.items.reset') }}
          <Kbd v-if="settingsStore.showShortcuts" keys="R" />
        </Button>
      </div>
      <span class="text-second text-sm whitespace-pre-line">
        {{ t('sidebar.configuration.description') }}
      </span>
      <div v-if="!configuratorActive" class="flex flex-col gap-2 mt-5">
        <span class="title">{{ t('sidebar.configuration.profile.title') }}</span>
        <span class="text-second text-sm whitespace-pre-line">
          {{ t('sidebar.configuration.profile.description') }}
        </span>
        <Button class="w-full justify-center mt-3" @click="settingsActive = true">
          {{ t('sidebar.configuration.profile.button') }}
        </Button>
      </div>
    </div>
    <ConfigurationFields v-if="configuratorActive" :settings="overlaySettingsStore" />
  </div>
</template>
