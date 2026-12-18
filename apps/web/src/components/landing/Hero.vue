<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Dunes from './Dunes.vue'
import Preview from './Preview.vue'

const { t } = useI18n()
</script>

<template>
  <section
    class="relative isolate overflow-clip bg-black pb-[clamp(136px,12vw,184px)] pt-(--header-height) text-[#fffaf7] max-[1023px]:pb-24 max-[740px]:pb-16"
  >
    <Dunes scene="hero" />
    <div class="landing-wrap">
      <div
        class="pt-[clamp(72px,8vw,144px)] pb-6 max-[740px]:pt-[52px] max-[740px]:pb-7 motion-safe:animate-landing-reveal"
      >
        <p
          class="mb-0 w-fit rounded-full bg-white/10 px-[13px] py-1.5 text-sm text-[#fffef1e0] max-[740px]:text-[13px]"
        >
          {{ t('landing.hero.eyebrow') }}
        </p>
        <h1
          class="my-[22px] text-[clamp(46px,5vw,72px)] leading-[1.08] font-[450] tracking-[-0.052em] max-[740px]:my-4 max-[740px]:text-[clamp(30px,9.1vw,52px)]"
        >
          {{ t('landing.hero.title') }}<br />{{ t('landing.hero.subtitle') }}
        </h1>
        <div
          class="flex items-center justify-between gap-6 max-[740px]:flex-col max-[740px]:items-start max-[740px]:gap-5 max-[740px]:text-[15px]"
        >
          <p class="text-pretty leading-[1.55] text-[#fffaf7e0]">
            {{ t('landing.hero.description') }}
          </p>
          <NuxtLink to="/configurator/valorant" class="landing-action">
            {{ t('landing.hero.action') }}
          </NuxtLink>
        </div>
      </div>
      <div data-parallax-preview><Preview /></div>
    </div>
  </section>
</template>
