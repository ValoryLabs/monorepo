<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import { openLink } from '@/lib/utils.ts'
import { UserValidator } from '@/services/auth/user.validator.ts'
import { getRandomPlayerName } from '@/services/leaderboard.ts'
import { getAccountInformation, getMMRInformation } from '@/services/playerInformation.ts'
import { useSettingsStore, useValorantStore } from '@/stores'
import { CircleHelp, Dices, Search } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import { ProfileHeader, ProfileRoot, ProfileSection } from '.'

const { t } = useI18n()

const loading = ref(false)

const valorantStore = useValorantStore()
const settingsStore = useSettingsStore()
const { riotID, apiKey } = storeToRefs(valorantStore)
const { configuratorActive } = storeToRefs(settingsStore)

async function validateData() {
  return new Promise((resolve, reject) => {
    loading.value = true
    setTimeout(async () => {
      const validationResult = await UserValidator.validate()
      if (!validationResult.success) {
        reject({ message: validationResult.message })
      } else {
        configuratorActive.value = true
        getAccountInformation()
        getMMRInformation()
        resolve({ message: 'toasts.dataVerifying.validationSuccess' })
      }
      loading.value = false
    }, 1000)
  })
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
  const name = await getRandomPlayerName()
  if (name) {
    riotID.value = name
  }
}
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
