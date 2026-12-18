<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { cn, openLink } from '@/lib/utils.ts'
import { useRouter } from '#imports'
import { useAuthStore, useSettingsStore, useUserStore } from '@/stores'
import { ChevronsUpDown, LifeBuoy, LogOut, NotebookText, SettingsIcon } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { LanguageSelector, UserAvatar, UserBio } from '.'

const router = useRouter()
const { t } = useI18n()

const authStore = useAuthStore()
const settingsStore = useSettingsStore()
const userStore = useUserStore()
const { user, loading, error } = storeToRefs(userStore)
const { showLeftSidebar, settingsActive } = storeToRefs(settingsStore)

watch(error, (newError) => {
  if (newError) {
    authStore.logout()
  }
})

onMounted(() => {
  userStore.fetchUser()
})
</script>

<template>
  <DropdownMenu>
    <div
      v-if="loading"
      class="flex items-center gap-2"
      :class="cn(!showLeftSidebar ? 'flex-col' : '')"
    >
      <template v-if="showLeftSidebar">
        <Skeleton class="size-8 flex flex-shrink-0 rounded-sm" />
        <div class="flex flex-col gap-1 items-start w-full">
          <Skeleton class="line-clamp-1 h-3 w-24 rounded-md" />
          <Skeleton class="line-clamp-3 h-2 w-16 rounded-md" />
        </div>
      </template>
      <Skeleton v-else class="size-8 flex flex-shrink-0 rounded-sm" />
    </div>
    <div v-else-if="error" class="font-bold w-full flex items-center justify-center h-5 mb-2">
      {{ t('profile_menu.error') }}
    </div>
    <DropdownMenuTrigger v-else-if="user && !loading && !error" as-child>
      <Button variant="profile" size="none" class="inline-flex justify-between">
        <template v-if="showLeftSidebar">
          <UserBio
            :avatar_url="user.avatar_url"
            :username="user.username"
            :twitch_display_name="user.twitch_display_name"
            :partner="user.broadcaster_type === 'partner'"
          />
          <ChevronsUpDown />
        </template>
        <UserAvatar :avatar_url="user.avatar_url" :size="30" v-else />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="w-56 mb-1">
      <DropdownMenuLabel class="flex items-center justify-start gap-2" v-if="user">
        <UserBio
          :avatar_url="user.avatar_url"
          :username="user.username"
          :twitch_display_name="user.twitch_display_name"
          :partner="user.broadcaster_type === 'partner'"
        />
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem @click="() => (settingsActive = true)">
          <SettingsIcon class="mr-1 size-4" />
          <span>{{ t('profile_menu.settings') }}</span>
        </DropdownMenuItem>
        <LanguageSelector />
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem @click="openLink('https://discord.gg/pYV4PBV5YW')">
        <LifeBuoy class="mr-1 size-4" />
        <span>{{ t('profile_menu.support') }}</span>
      </DropdownMenuItem>
      <DropdownMenuItem @click="router.push({ name: 'terms' })">
        <NotebookText class="text-muted-foreground mr-1 size-4" />
        <span>{{ t('profile_menu.terms') }}</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem @click="authStore.logout()">
        <LogOut class="text-muted-foreground mr-1 size-4" />
        <span>{{ t('profile_menu.logout') }}</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
