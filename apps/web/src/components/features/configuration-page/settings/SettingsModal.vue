<script setup lang="ts">
import { Valorant } from '@/components/shared/icons'
import { useSettingsStore } from '@/stores'
import { X } from 'lucide-vue-next'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'
import { ValorantTab } from './ValorantTab'

const settings = useSettingsStore()
const { t } = useI18n()
</script>

<template>
  <DialogRoot v-model:open="settings.settingsActive">
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-md duration-150 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0"
      />
      <DialogContent
        :aria-describedby="undefined"
        class="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(760px,calc(100%-1.5rem))] -translate-1/2 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111113] text-white shadow-2xl duration-150 ease-out motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-98 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-98"
      >
        <header
          class="flex shrink-0 items-center justify-between border-b border-white/8 py-3 pr-3 pl-4 sm:py-4 sm:pr-4 sm:pl-6"
        >
          <DialogTitle
            class="flex items-center gap-2 text-lg font-semibold tracking-tight sm:gap-3"
          >
            <Valorant :size="21" color="#ff4655" aria-hidden="true" />
            {{ t('components.settings.tabs.valorant.title') }}
            <span aria-hidden="true" class="font-normal text-zinc-600">/</span>
            <span class="font-medium text-zinc-300">{{ t('components.settings.title') }}</span>
          </DialogTitle>
          <DialogClose
            :aria-label="t('components.settings.close')"
            class="grid size-9 cursor-pointer place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <X class="size-5" />
          </DialogClose>
        </header>
        <ValorantTab />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
