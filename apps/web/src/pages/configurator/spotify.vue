<script setup lang="ts">
import { definePageMeta, useHead } from '#imports'
import { Content, RightSidebar } from '@/components/features/configuration-page/spotify'
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'configurator-spotify' })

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
