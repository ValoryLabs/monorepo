<script setup lang="ts">
import { useRouter } from '#imports'
import { demoOverlayPath, demoOverlaySize } from '@/data/demoOverlay'
import { ArrowUpRight, Copy, MonitorPlay } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const router = useRouter()
const copyStatus = ref<'copied' | 'copyFallback'>()

async function copyDemoLink() {
  const path = router.resolve(demoOverlayPath).href
  const url = new URL(path, window.location.origin)
  try {
    await navigator.clipboard.writeText(url.href)
    copyStatus.value = 'copied'
  } catch {
    copyStatus.value = 'copyFallback'
  }
}

const steps = computed(() => [
  [t('landing.setup.account.title'), t('landing.setup.account.description')],
  [t('landing.setup.copy.title'), t('landing.setup.copy.description')],
  [t('landing.setup.source.title'), t('landing.setup.source.description')],
])
</script>

<template>
  <section
    id="setup"
    class="landing-wrap bg-black py-[clamp(56px,7vw,104px)]"
    aria-labelledby="setup-title"
  >
    <h2 id="setup-title" class="landing-section-title">{{ t('landing.setup.title') }}</h2>
    <ol
      class="mt-7 grid gap-7 border-t border-[#ffffff24] pt-6 min-[761px]:mt-10 min-[761px]:grid-cols-3 min-[761px]:gap-[5%]"
    >
      <li
        v-for="([title, description], i) in steps"
        :key="i"
        class="max-[761px]:grid max-[761px]:grid-cols-[36px_1fr] max-[761px]:items-baseline"
      >
        <span class="text-sm leading-normal text-[#99999f] tabular-nums" aria-hidden="true"
          >0{{ i + 1 }}</span
        >
        <h3 class="mb-2 text-[21px] font-medium tracking-[-0.02em] min-[761px]:mt-4">
          {{ title }}
        </h3>
        <p class="col-start-2 text-pretty leading-[1.55] text-[#b7b7bd]">{{ description }}</p>
      </li>
    </ol>
    <div
      class="mt-10 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 rounded-xl bg-[#101012] px-6 py-5 min-[941px]:grid-cols-[auto_minmax(0,1fr)_auto]"
    >
      <MonitorPlay :size="23" class="mt-0.5 self-start text-[#ff766f]" aria-hidden="true" />
      <div>
        <h3 class="mb-1 text-[17px] font-medium tracking-[-0.02em]">
          {{ t('landing.setup.demo.title') }}
        </h3>
        <p class="text-sm leading-[1.55] text-pretty text-[#b7b7bd]">
          {{ t('landing.setup.demo.description', demoOverlaySize) }}
        </p>
      </div>
      <div
        class="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium max-[941px]:col-start-2 *:inline-flex *:min-h-11 *:items-center *:gap-[7px]"
      >
        <NuxtLink class="hover:underline" :to="demoOverlayPath" target="_blank" rel="noopener">
          {{ t('landing.setup.demo.open') }} <ArrowUpRight :size="16" aria-hidden="true" />
        </NuxtLink>
        <button
          class="cursor-pointer rounded-lg bg-[#ffffff10] px-3 hover:bg-[#ffffff20]"
          type="button"
          @click="copyDemoLink"
        >
          <Copy :size="16" aria-hidden="true" /> {{ t('landing.setup.demo.copy') }}
        </button>
      </div>
      <p
        class="col-start-2 -col-end-1 text-sm leading-[1.55] text-pretty text-[#b7b7bd] empty:-mt-2"
        role="status"
      >
        {{ copyStatus ? t(`landing.setup.demo.${copyStatus}`) : '' }}
      </p>
    </div>
  </section>
</template>
