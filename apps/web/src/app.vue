<script setup lang="ts">
import { useHead, useRoute, useSeoMeta } from '#imports'
import { overlayFonts } from '@/assets/overlayFonts'
import { useI18n } from 'vue-i18n'
import { Toaster } from 'vue-sonner'

const route = useRoute()
const { locale } = useI18n()
useHead(() => ({
  htmlAttrs: { lang: locale.value },
  titleTemplate: (title) => (title ? `${title} · VALORY` : 'VALORY'),
  link:
    route.path === '/'
      ? [
          {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: '/fonts/geist.woff2',
            crossorigin: 'anonymous',
          },
        ]
      : [{ rel: 'stylesheet', href: overlayFonts }],
}))
useSeoMeta({
  ogSiteName: 'VALORY',
  ogImage: 'https://valory.su/meta.webp',
  twitterCard: 'summary_large_image',
  twitterImage: 'https://valory.su/meta.webp',
})
</script>

<template>
  <NuxtLoadingIndicator color="#ff4655" :height="2" />
  <ClientOnly>
    <Toaster
      position="top-right"
      :toast-options="{
        unstyled: true,
        class:
          'bg-black/70 p-4 text-foreground rounded-md flex w-[356px] items-center text-sm gap-3 backdrop-blur-md border border-white/10',
      }"
    />
  </ClientOnly>
  <NuxtPage />
</template>
