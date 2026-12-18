<script setup lang="ts">
import { Valory } from '@/components/shared/icons'
import { LanguageSwitcher } from '@/components/ui'
import { useAuthStore, useUserStore } from '@/stores'
import { useWindowScroll } from '@vueuse/core'
import { ArrowUpRight } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { y } = useWindowScroll()

// Pinia is installed client-side only (plugins/client-services.client.ts), so
// the header renders the signed-out variant during SSR and switches after
// hydration.
const signedIn = ref(false)
const avatarUrl = ref<string | null>(null)
const usernameInitial = ref('')

onMounted(async () => {
  const authStore = useAuthStore()
  if (!authStore.isAuthenticated) return
  signedIn.value = true
  const userStore = useUserStore()
  await userStore.fetchUser()
  avatarUrl.value = userStore.user?.avatar_url ?? null
  usernameInitial.value = userStore.user?.username?.charAt(0).toUpperCase() ?? ''
})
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
          v-if="!signedIn"
          to="/sign-in"
          class="landing-action min-h-[38px] whitespace-nowrap px-[18px] py-2 text-sm max-[420px]:px-3 max-[420px]:text-[13px]"
          >{{ t('landing.nav.signIn') }}</NuxtLink
        >
        <template v-else>
          <NuxtLink
            to="/configurator"
            class="landing-action min-h-[38px] whitespace-nowrap px-[18px] py-2 text-sm max-[420px]:px-3 max-[420px]:text-[13px]"
            >{{ t('landing.nav.dashboard') }}</NuxtLink
          >
          <NuxtLink to="/configurator" aria-label="Dashboard" class="shrink-0">
            <img
              v-if="avatarUrl"
              class="size-9 rounded-full ring-1 ring-white/15 max-[420px]:size-8"
              :src="avatarUrl"
              alt=""
            />
            <span
              v-else
              class="flex size-9 items-center justify-center rounded-full bg-neutral-600 ring-1 ring-white/15 max-[420px]:size-8"
            >
              <span class="text-sm font-medium text-white">{{ usernameInitial }}</span>
            </span>
          </NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>
