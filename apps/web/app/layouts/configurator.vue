<script setup lang="ts">
import { ProfileMenu } from '@/components/configurator/left-sidebar/profile-menu'
import { Valory } from '@/components/icons'
import { useMediaQuery } from '@vueuse/core'
const route = useRoute()
const compact = useMediaQuery('(max-width: 899px)')
const stack = computed(() => compact.value && route.name === 'studio-valorant')
</script>

<template>
  <div class="configurator flex h-dvh overflow-hidden bg-background" :class="{ 'flex-col': stack }">
    <header v-if="stack" class="flex shrink-0 items-center justify-between border-b px-4 py-1">
      <NuxtLink to="/" aria-label="Valory"><Valory class="size-6 text-valory" /></NuxtLink>
      <ProfileMenu />
    </header>
    <ConfiguratorLeftSidebar v-else />
    <main class="flex min-h-0 min-w-0 flex-1 overflow-hidden" :class="{ 'flex-col': stack }">
      <slot />
    </main>
    <ConfiguratorBetaModal />
    <ConfiguratorSettingsModal />
  </div>
</template>
