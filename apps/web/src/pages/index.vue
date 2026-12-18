<script setup lang="ts">
import { definePageMeta, useHead, useSeoMeta } from '#imports'
import Closing from '@/components/landing/Closing.vue'
import Faq from '@/components/landing/Faq.vue'
import LandingHeader from '@/components/landing/Header.vue'
import Hero from '@/components/landing/Hero.vue'
import Setup from '@/components/landing/Setup.vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'home' })

const { t } = useI18n()
const title = computed(() => t('landing.meta.title'))
const description = computed(() => t('landing.meta.description'))
useHead({ htmlAttrs: { class: 'motion-safe:scroll-smooth' } })
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website' })
</script>

<template>
  <div
    class="font-landing overflow-x-clip bg-black text-[#f7f7f7] [--header-height:76px] max-[801px]:[--header-height:64px] [&_:is(#preview,#setup,#faq,#community)]:scroll-mt-[calc(var(--header-height)+12px)] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-white"
  >
    <LandingHeader />
    <main>
      <Hero />
      <Setup />
      <Faq />
    </main>
    <Closing />
  </div>
</template>
