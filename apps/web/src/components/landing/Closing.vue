<script setup lang="ts">
import { Discord, Github, Hearts, Telegram, Twitch, Valory } from '@/components/shared/icons'
import { useI18n } from 'vue-i18n'
import Dunes from './Dunes.vue'

const { t } = useI18n()
const repo = 'https://github.com/ValoryLabs/Valory'
const socials = [
  { icon: Github, name: 'GitHub', href: repo },
  { icon: Twitch, name: 'Twitch', href: 'https://www.twitch.tv/magicxcmd' },
  { icon: Telegram, name: 'Telegram', href: 'https://t.me/magicxcmd' },
  { icon: Hearts, name: 'DonationAlerts', href: 'https://www.donationalerts.com/r/haxgun' },
]
</script>

<template>
  <section
    class="relative isolate overflow-hidden bg-linear-to-b from-black via-[#181a20] via-60% to-black pt-[clamp(72px,8vw,128px)]"
    aria-labelledby="closing-title"
  >
    <Dunes scene="closing" />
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
        <a class="landing-action" href="/configurator/valorant">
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

  <footer id="community" class="landing-wrap pt-18 pb-10 text-sm leading-normal text-[#d3d3d5]">
    <div
      class="grid grid-cols-2 items-start gap-x-5 gap-y-9 min-[801px]:grid-cols-[repeat(3,1fr)_auto] min-[801px]:gap-8 min-[1021px]:grid-cols-[1.2fr_1fr_1fr_1.15fr_auto] [&_nav_a]:transition-colors [&_nav_a]:duration-160 [&_nav_a:hover]:text-white"
    >
      <a href="/" class="max-[1021px]:col-span-full flex items-center gap-2.5 font-valory text-lg">
        <Valory />
        VALORY
      </a>
      <nav class="grid justify-items-start gap-3" aria-labelledby="explore-title">
        <h3 class="mb-1 text-[13px] text-[#95959b]" id="explore-title">
          {{ t('landing.footer.explore') }}
        </h3>
        <a href="#preview">{{ t('landing.footer.preview') }}</a>
        <a href="#setup">{{ t('landing.footer.guide') }}</a>
        <a href="#faq">FAQ</a>
        <a :href="repo">{{ t('landing.footer.source') }}</a>
      </nav>
      <nav class="grid justify-items-start gap-3" aria-labelledby="product-title">
        <h3 class="mb-1 text-[13px] text-[#95959b]" id="product-title">
          {{ t('landing.footer.product') }}
        </h3>
        <a href="/configurator/valorant">{{ t('landing.footer.configurator') }}</a>
        <a href="/sign-in">{{ t('landing.footer.signIn') }}</a>
        <a href="https://status.valory.su/">{{ t('landing.footer.status') }}</a>
      </nav>
      <nav class="grid justify-items-start gap-3" aria-labelledby="support-title">
        <h3 class="mb-1 text-[13px] text-[#95959b]" id="support-title">
          {{ t('landing.footer.support') }}
        </h3>
        <a href="mailto:contact@valory.su">{{ t('landing.footer.contact') }}</a>
        <a :href="repo + '/issues/new'">{{ t('landing.footer.bug') }}</a>
        <a href="/terms">{{ t('landing.footer.terms') }}</a>
      </nav>
      <nav
        class="grid justify-items-start gap-3 max-[801px]:col-span-full"
        aria-labelledby="social-title"
      >
        <h3 class="mb-1 text-[13px] text-[#95959b]" id="social-title">
          {{ t('landing.footer.community') }}
        </h3>
        <div
          class="grid grid-cols-[repeat(4,44px)] gap-1.5 *:flex *:min-h-11 *:items-center *:justify-center *:rounded-[10px] *:bg-[#0e0e0f] *:hover:bg-[#222]"
        >
          <a
            class="col-span-full gap-2.5 font-medium text-white"
            href="https://discord.gg/pYV4PBV5YW"
          >
            <Discord :size="18" /> {{ t('landing.footer.discord') }}
          </a>
          <a v-for="link in socials" :key="link.name" :href="link.href" :aria-label="link.name">
            <component :is="link.icon" :size="18" color="currentColor" />
          </a>
        </div>
      </nav>
    </div>
    <div
      class="mt-10 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-[#939397] min-[801px]:mt-16"
    >
      <p>
        {{ t('landing.footer.legal') }}
      </p>
      <span>© ValoryLabs</span>
    </div>
  </footer>
</template>
