<script setup lang="ts">
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'home' })

const { t } = useI18n()
const title = computed(() => t('landing.meta.title'))
const description = computed(() => t('landing.meta.description'))
useHead({ htmlAttrs: { class: 'motion-safe:scroll-smooth' } })
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website' })
</script>

<template>
  <div>
    <LandingHero />
    <LandingSetup />
    <LandingFaq />
    <LandingClosing />
  </div>
</template>
