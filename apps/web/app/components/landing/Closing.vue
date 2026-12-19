<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <section
    class="relative isolate overflow-hidden bg-linear-to-b from-black via-[#181a20] via-60% to-black pt-[clamp(72px,8vw,128px)]"
    aria-labelledby="closing-title"
  >
    <LandingDunes scene="closing" />
    <div
      class="landing-wrap grid grid-cols-1 items-start gap-12 pb-10 min-[801px]:grid-cols-[40%_90%] min-[801px]:gap-[5%] min-[801px]:pb-22 min-[1021px]:grid-cols-[35%_77%] min-[1021px]:gap-[7%]"
    >
      <div class="z-2 pt-4 max-[801px]:max-w-[460px]">
        <h2 id="closing-title" class="landing-section-title">
          {{ t('landing.closing.title') }}
        </h2>
        <p class="mt-6 mb-9 max-w-[36ch] text-pretty leading-[1.55] text-[#ceced1]">
          {{ t('landing.closing.description') }}
        </p>
        <a class="landing-action" href="/studio/valorant">
          {{ t('landing.closing.action') }}
        </a>
      </div>
      <img
        class="w-full self-center rounded-xl border-4 border-[#222] outline outline-[#ffffff20] mask-b-from-78% min-[801px]:rounded-2xl min-[801px]:border-6 min-[1021px]:self-start"
        data-parallax-preview
        src="/home/previews/valorant.webp"
        :alt="t('landing.closing.alt')"
        loading="lazy"
        width="1890"
        height="984"
      />
    </div>
  </section>
</template>
