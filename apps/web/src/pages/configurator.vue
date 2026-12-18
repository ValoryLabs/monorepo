<script setup lang="ts">
import { definePageMeta } from '#imports'
import { BetaModal } from '@/components/features/configuration-page'
import { LeftSidebar } from '@/components/features/configuration-page/left-sidebar'
import { SettingsModal } from '@/components/features/configuration-page/settings'

definePageMeta({ name: 'configurator', requiresAuth: true })
</script>

<template>
  <div class="inline-flex w-dvw h-dvh overflow-x-hidden">
    <BetaModal />
    <SettingsModal />
    <LeftSidebar />
    <main class="inline-flex w-dvw h-dvh bg-background overflow-hidden">
      <NuxtPage />
    </main>
  </div>
</template>
