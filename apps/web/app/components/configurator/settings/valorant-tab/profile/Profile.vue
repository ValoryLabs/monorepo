<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import { getRandomPlayerName, warmRandomPlayerPool } from '@/services/henrik/leaderboard'
import {
  getAccountInformation,
  getMatchHistory,
  getMMRInformation,
} from '@/services/henrik/playerInformation'
import { useSettingsStore, useValorantStore } from '@/stores'
import { CircleHelp, Dices, Search } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import { ProfileHeader, ProfileRoot, ProfileSection } from '.'

const { t } = useI18n()

const loading = ref(false)

const { validate } = useUserValidator()
const valorantStore = useValorantStore()
const settingsStore = useSettingsStore()
const { riotID, apiKey } = storeToRefs(valorantStore)
const { configuratorActive } = storeToRefs(settingsStore)

async function validateData() {
  loading.value = true
  try {
    const previousPuuid = valorantStore.puuid
    const validationResult = await validate()
    if (!validationResult.success) {
      throw { message: validationResult.message }
    }

    if (valorantStore.puuid !== previousPuuid) {
      valorantStore.sessionMatches = []
      valorantStore.winCount = 0
      valorantStore.loseCount = 0
      valorantStore.lastMatches = ['-', '-', '-', '-', '-']
      valorantStore.seasonWinrate = 0
    }

    configuratorActive.value = true
    const loadedAccount = await getAccountInformation()
    if (loadedAccount) {
      await Promise.all([getMMRInformation(), getMatchHistory({ preview: true })])
    } else {
      await getMMRInformation()
    }
    return { message: 'toasts.dataVerifying.validationSuccess' }
  } finally {
    loading.value = false
  }
}

const search = () => {
  if (loading.value) return
  toast.promise(validateData(), {
    loading: t('toasts.dataVerifying.loading'),
    success: t('toasts.dataVerifying.success'),
    error: t('toasts.dataVerifying.error'),
    description: (data: { message: string }) => t(data.message),
  })
}

const getRandomPlayer = async () => {
  if (loading.value) return
  const name = await getRandomPlayerName(riotID.value)
  if (name) {
    riotID.value = name
  }
}

onMounted(() => {
  if (configuratorActive.value) {
    void warmRandomPlayerPool()
  }
})

watch(configuratorActive, (active) => {
  if (active) {
    void warmRandomPlayerPool()
  }
})
</script>

<template>
  <ProfileRoot>
    <ProfileHeader />
    <TooltipProvider>
      <form
        class="grid items-end gap-3 @min-[540px]:grid-cols-[1fr_1fr_auto]"
        @submit.prevent="search"
      >
        <ProfileSection
          id="riotID"
          v-model="riotID"
          label="Riot ID"
          placeholder="nickname#tag"
          :disabled="apiKey.length === 10"
          :action-label="t('components.tooltips.randomRiotId')"
          :action-disabled="!configuratorActive"
          @action="getRandomPlayer"
        >
          <Dices aria-hidden="true" />
        </ProfileSection>
        <ProfileSection
          id="apiKey"
          v-model="apiKey"
          label="Henrik API"
          placeholder="Henrik API Key"
          password
          :action-label="t('components.tooltips.apiKey')"
          @action="openLink('https://discord.gg/pYV4PBV5YW')"
        >
          <CircleHelp aria-hidden="true" />
        </ProfileSection>
        <Button
          type="submit"
          class="h-10 justify-center rounded-lg bg-white text-black transition-colors hover:bg-zinc-200"
          :icon="Search"
          :loading="loading"
          :disabled="loading"
        >
          {{ t('sidebar.buttons.search') }}
        </Button>
      </form>
    </TooltipProvider>
  </ProfileRoot>
</template>
