<script setup lang="ts">
import { useHead } from '#imports'
import PreviewBadge from '@/components/features/configuration-page/valorant/content/Preview.vue'
import ConfigurationFields from '@/components/features/configuration-page/valorant/right-sidebar/configuration/ConfigurationFields.vue'
import Valory from '@/components/shared/icons/other/Valory.vue'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CONFIGURATOR_NAV_DATA } from '@/data/ConfiguratorNav.data'
import { demoOverlayStats } from '@/data/demoOverlay'
import { valorantOverlayDefaults } from '@/data/valorantOverlayDefaults'
import { getOverlayComponent } from '@/lib/utils'
import { ArrowUpRight, CircleUserRound } from 'lucide-vue-next'
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const settings = reactive({ ...valorantOverlayDefaults, overlayStyle: 'new' })
const overlay = computed(() => getOverlayComponent(settings.overlayStyle))
useHead(() => ({
  link:
    settings.overlayFont === 'Inter'
      ? []
      : [
          {
            rel: 'stylesheet',
            href: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(settings.overlayFont)}:wght@400;500;600;700&display=swap`,
          },
        ],
}))

function resetSettings() {
  Object.assign(settings, valorantOverlayDefaults, { overlayStyle: 'new' })
}
</script>

<template>
  <div
    id="preview"
    class="relative isolate grid h-[clamp(500px,49vw,600px)] grid-cols-[60px_minmax(0,1fr)_clamp(284px,28%,322px)] overflow-hidden rounded-[18px] border border-[#ffffff24] bg-[#070707] text-[#f2f2f2] shadow-[0_16px_48px_#0004] max-[821px]:h-auto max-[821px]:grid-cols-1"
  >
    <div
      class="flex flex-col items-center gap-3.5 border-e border-[#ffffff14] bg-black px-2 py-4 max-[821px]:hidden"
      aria-hidden="true"
    >
      <Valory class="size-6 text-valory" />
      <div v-for="group in CONFIGURATOR_NAV_DATA" :key="group.title" class="grid gap-1">
        <span
          v-for="link in group.links"
          :key="link.label"
          class="grid size-8 place-items-center rounded-[7px]"
          :class="[
            link.link === 'configurator-valorant'
              ? 'bg-[#ff46552c] text-[#ff766f]'
              : 'text-[#bdbdc4]',
            { 'opacity-40': link.disabled },
          ]"
        >
          <component :is="link.icon" class="size-4" />
        </span>
      </div>
      <CircleUserRound class="mt-auto size-6 text-muted-foreground" />
    </div>

    <div class="min-h-0 min-w-0 p-3.5 max-[821px]:p-1.5">
      <div
        class="@container relative grid h-full grid-cols-1 place-items-center overflow-hidden rounded-[12px] border border-[#ffffff1a] max-[821px]:h-auto max-[821px]:aspect-video"
      >
        <img
          class="absolute inset-0 size-full object-cover"
          src="/home/ascent.webp"
          alt=""
          width="1600"
          height="900"
          fetchpriority="high"
        />
        <PreviewBadge class="top-3! right-3!" />
        <div class="relative w-max scale-85 @max-[431px]:scale-62 @max-[341px]:scale-54">
          <component
            :is="overlay"
            v-bind="{ ...settings, ...demoOverlayStats }"
            :rank="t('landing.preview.rank')"
            riot-id="VALORY#LIVE"
            :level="142"
            :peak-id="26"
            peak-name="Immortal 3"
            :peakRR="153"
            :leaderboard-place="3210"
          />
        </div>
      </div>
    </div>

    <aside
      class="min-h-0 border-s border-[#ffffff14] bg-black p-2 max-[821px]:min-h-[330px] max-[821px]:border-s-0"
      :aria-label="t('sidebar.configuration.title')"
    >
      <Tabs default-value="configuration" class="h-full">
        <TabsList>
          <TabsTrigger value="configuration">{{ t('sidebar.configuration.title') }}</TabsTrigger>
          <TabsTrigger value="generate">{{ t('sidebar.buttons.generate') }}</TabsTrigger>
        </TabsList>
        <TabsContent
          value="configuration"
          class="min-h-0 overflow-auto px-2 pt-1 pb-4.5 text-[14px] max-[821px]:overflow-visible max-[821px]:px-3 scrollbar-thin"
        >
          <div class="mb-1.5 flex items-center justify-between gap-2">
            <h2 class="title">{{ t('sidebar.configuration.title') }}</h2>
            <Button variant="ghost" size="sm" @click="resetSettings">
              {{ t('components.shortcuts.items.reset') }}
            </Button>
          </div>
          <p class="mb-5 text-[13px] whitespace-pre-line text-muted-foreground">
            {{ t('sidebar.configuration.description') }}
          </p>
          <ConfigurationFields :settings="settings" />
        </TabsContent>
        <TabsContent
          value="generate"
          class="min-h-0 overflow-auto px-2 pt-1 pb-4.5 text-[14px] max-[821px]:overflow-visible max-[821px]:px-3"
        >
          <NuxtLink to="/configurator/valorant" class="landing-action gap-2">
            {{ t('landing.hero.action') }} <ArrowUpRight :size="16" />
          </NuxtLink>
        </TabsContent>
      </Tabs>
    </aside>
  </div>
</template>
