<script setup lang="ts">
import { Valory } from '@/components/shared/icons'
import { LanguageSwitcher } from '@/components/ui'
import { useWindowScroll } from '@vueuse/core'
import { ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { y } = useWindowScroll()
</script>

<template>
  <header
    class="sticky top-0 z-10 -mb-(--header-height) before:pointer-events-none before:absolute before:inset-0 before:-z-10"
  >
    <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 z-0 h-40 isolate">
      <div
        class="absolute inset-x-0 top-0 h-40 backdrop-blur-3xl backdrop-saturate-150"
        style="
          mask-image: linear-gradient(
            rgb(0, 0, 0) 0%,
            rgb(0, 0, 0) 34%,
            rgba(0, 0, 0, 0.78) 52%,
            rgba(0, 0, 0, 0.42) 74%,
            transparent 100%
          );
        "
      ></div>
    </div>
    <div
      class="landing-wrap relative flex min-h-(--header-height) items-center justify-between z-100 gap-3 text-sm max-[420px]:w-[92%] max-[420px]:gap-1.5"
    >
      <a href="/" class="max-[801px]:w-[100px] flex items-center gap-2.5 font-valory text-lg">
        <Valory />
        VALORY
      </a>
      <nav
        class="flex items-center gap-[clamp(16px,2vw,32px)] max-[800px]:hidden [&>a]:flex [&>a]:min-h-11 [&>a]:items-center [&>a]:gap-[3px] [&>a]:text-[#ffffffc7] [&>a]:transition-colors [&>a:hover]:text-white max-[931px]:[&>a:last-child]:hidden"
        :aria-label="t('landing.nav.label')"
      >
        <a href="#preview">{{ t('landing.nav.preview') }}</a>
        <a href="#setup">{{ t('landing.nav.setup') }}</a>
        <a href="#community">{{ t('landing.footer.community') }}</a>
        <a href="https://github.com/ValoryLabs/Valory">GitHub <ArrowUpRight :size="14" /></a>
      </nav>
      <div class="flex items-center gap-2.5 max-[420px]:gap-1">
        <LanguageSwitcher variant="compact" />
        <NuxtLink
          to="/sign-in"
          class="landing-action min-h-[38px] whitespace-nowrap px-[18px] py-2 text-sm max-[420px]:px-3 max-[420px]:text-[13px]"
          >{{ t('landing.nav.signIn') }}</NuxtLink
        >
      </div>
    </div>
  </header>
</template>
