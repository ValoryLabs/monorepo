<script setup lang="ts">
import { ProfileMenu } from '@/components/configurator/left-sidebar/profile-menu'
import { Valory } from '@/components/icons'
import { useSettingsStore } from '@/stores'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'

const route = useRoute()
const compact = useMediaQuery('(max-width: 899px)')
const stack = computed(() => compact.value && route.name === 'studio-valorant')
const settingsStore = useSettingsStore()
const { isPreviewFullscreen } = storeToRefs(settingsStore)

const handleFullscreenChange = () => {
  if (!document.fullscreenElement && isPreviewFullscreen.value) {
    isPreviewFullscreen.value = false
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  if (isPreviewFullscreen.value) {
    isPreviewFullscreen.value = false
  }
})
</script>

<template>
  <div class="configurator flex h-dvh overflow-hidden bg-background" :class="{ 'flex-col': stack }">
    <template v-if="!isPreviewFullscreen">
      <header v-if="stack" class="flex shrink-0 items-center justify-between border-b px-4 py-1">
        <NuxtLink to="/" aria-label="Valory"><Valory class="size-6 text-valory" /></NuxtLink>
        <ProfileMenu />
      </header>
      <ConfiguratorLeftSidebar v-else />
    </template>
    <main class="flex min-h-0 min-w-0 flex-1 overflow-hidden" :class="{ 'flex-col': stack }">
      <slot />
    </main>
    <ConfiguratorBetaModal />
    <ConfiguratorSettingsModal />
  </div>
</template>
