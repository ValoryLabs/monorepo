<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useSettingsStore, useUserStore, useValorantOverlayStore } from '@/stores'
import { Columns2, Layers, Redo2, Undo2 } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import ConfigurationFields from './ConfigurationFields.vue'

const settingsStore = useSettingsStore()
const userStore = useUserStore()
const { configuratorActive, settingsActive } = storeToRefs(settingsStore)
const { user } = storeToRefs(userStore)

const { t } = useI18n()

const overlaySettingsStore = useValorantOverlayStore()
const { canUndo, canRedo, hasBaselineChanges, isComparingBefore, activeOverlayId, overlaysList } =
  storeToRefs(overlaySettingsStore)

watch(
  () => user.value?.id,
  (id) => {
    if (id && !overlaysList.value.length) {
      void overlaySettingsStore.loadOverlays()
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="z-20 flex flex-col gap-2 pb-4">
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

      <div v-if="user && overlaysList.length > 1" class="mt-1 flex items-center gap-2">
        <Layers class="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        <Select
          :model-value="activeOverlayId ?? undefined"
          @update:model-value="(id) => id && overlaySettingsStore.switchOverlay(String(id))"
        >
          <SelectTrigger class="h-8 w-full cursor-pointer text-xs">
            <SelectValue :placeholder="t('sidebar.generate.overlays.title')" />
          </SelectTrigger>
          <SelectContent class="w-[var(--reka-select-trigger-width)]">
            <SelectGroup>
              <SelectItem
                v-for="item in overlaysList"
                :key="item.id"
                :value="item.id"
                class="cursor-pointer text-xs data-[state=checked]:bg-white/10"
              >
                {{ item.name }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div
        v-if="configuratorActive"
        class="mt-1 flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.02] p-1"
      >
        <TooltipProvider :delay-duration="300">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon"
                class="size-7"
                :disabled="!canUndo"
                :aria-label="t('sidebar.studio.undo')"
                @click="overlaySettingsStore.undo()"
              >
                <Undo2 class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{{ t('sidebar.studio.undo') }} (Ctrl+Z)</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon"
                class="size-7"
                :disabled="!canRedo"
                :aria-label="t('sidebar.studio.redo')"
                @click="overlaySettingsStore.redo()"
              >
                <Redo2 class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{{ t('sidebar.studio.redo') }} (Ctrl+Shift+Z)</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Button
          variant="ghost"
          size="sm"
          class="ml-auto h-7 gap-1.5 px-2 text-xs"
          :class="isComparingBefore && 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/25'"
          :disabled="!hasBaselineChanges && !isComparingBefore"
          @click="overlaySettingsStore.toggleCompareBefore()"
        >
          <Columns2 class="size-3.5" aria-hidden="true" />
          <span>
            {{ isComparingBefore ? t('sidebar.studio.comparing') : t('sidebar.studio.compare') }}
          </span>
        </Button>
      </div>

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
