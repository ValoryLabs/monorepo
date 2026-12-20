<script setup lang="ts">
import ScrollFade from '@/components/ui/ScrollFade.vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMediaQuery } from '@vueuse/core'
import { ChevronLeft } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

import { useSettingsStore } from '@/stores'
import { Generate } from '.'
import { Configuration } from './configuration'

const { t } = useI18n()

const compact = useMediaQuery('(max-width: 899px)')
const configScrollRef = ref<HTMLElement | null>(null)
const settingsStore = useSettingsStore()
const { showRightSidebar, configuratorActive, isPreviewFullscreen } = storeToRefs(settingsStore)
const visible = computed(() => compact.value || showRightSidebar.value)
</script>

<template>
  <aside
    v-if="!isPreviewFullscreen"
    :class="[
      'relative flex h-full w-86 shrink-0 max-[900px]:min-h-0 max-[900px]:w-full max-[900px]:flex-1 flex-col border bg-background motion-safe:transition-[margin-right] motion-safe:duration-240 ease-[cubic-bezier(0.76,0,0.24,1)]',
      !visible && '-mr-86',
    ]"
  >
    <div
      :inert="!visible"
      class="flex min-h-0 flex-col flex-1 p-2 gap-1 motion-safe:transition-opacity motion-safe:duration-150"
      :class="[!visible ? 'opacity-0 pointer-events-none' : 'opacity-100']"
    >
      <Tabs default-value="configuration" class="min-h-0 flex-1">
        <TabsList class="configuration-tabs shrink-0">
          <TabsTrigger value="configuration">
            {{ t('sidebar.configuration.title') }}
          </TabsTrigger>
          <TabsTrigger :disabled="!configuratorActive" value="generate">
            {{ t('sidebar.buttons.generate') }}
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="configuration"
          class="relative flex min-h-0 flex-col overflow-hidden data-[state=inactive]:hidden"
        >
          <div
            ref="configScrollRef"
            class="ml-2 min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pr-3 pb-5"
          >
            <Configuration />
          </div>
          <ScrollFade :target="configScrollRef" />
        </TabsContent>

        <TabsContent value="generate" class="ml-2 min-h-0 overflow-y-auto pr-3 pb-5">
          <Generate />
        </TabsContent>
      </Tabs>
    </div>

    <button
      @click="() => (showRightSidebar = !showRightSidebar)"
      v-if="!compact && showRightSidebar"
      aria-label="toggle sidebar"
      :class="[
        'absolute inset-y-0 z-30 w-[4px] transition-all duration-200 hover:bg-neutral-800 sm:flex hidden',
        !visible ? 'left-[-4px] cursor-w-resize' : 'left-[-4px] cursor-e-resize',
      ]"
    >
      <span class="absolute inset-x-1.5 inset-y-0 opacity-20"></span>
    </button>
  </aside>

  <button
    v-if="!visible && !isPreviewFullscreen"
    @click="() => (showRightSidebar = !showRightSidebar)"
    aria-label="open sidebar"
    class="cursor-pointer fixed right-2 top-4 z-50 p-2 bg-background border rounded-md hover:bg-neutral-900 transition-colors duration-200"
  >
    <ChevronLeft class="size-4" />
  </button>
</template>
