<script setup lang="ts">
import { Content, RightSidebar } from '@/components/configurator/spotify'
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'studio-spotify' })

const { t } = useI18n()

useHead({
  title: t('pages.configurator.spotify'),
})
</script>

<template>
  <div class="contents">
    <Content />
    <RightSidebar />
  </div>
</template>
