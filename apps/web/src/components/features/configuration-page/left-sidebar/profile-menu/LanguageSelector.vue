<script lang="ts" setup>
import {
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu'
import { AVAILABLE_LOCALES } from '@/i18n'
import { Check, Globe } from 'lucide-vue-next'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const currentLanguage = computed(() => {
  return AVAILABLE_LOCALES.find((lang) => lang.code === locale.value)
})

const currentLanguageName = computed(() => {
  return currentLanguage.value?.name || 'English'
})
</script>

<template>
  <DropdownMenuSub>
    <DropdownMenuSubTrigger>
      <Globe class="size-4 mr-1" />
      <span>{{ t('components.languageSwitcher') }}</span>
      <span class="ml-auto bg-white/10 rounded-sm py-1 px-2 text-xs text-muted-foreground">
        {{ currentLanguageName }}
      </span>
    </DropdownMenuSubTrigger>
    <DropdownMenuPortal>
      <DropdownMenuSubContent>
        <DropdownMenuItem
          v-for="lang in AVAILABLE_LOCALES"
          :key="lang.code"
          @select="locale = lang.code"
          class="cursor-pointer"
        >
          <Check v-if="locale === lang.code" class="mr-2 h-4 w-4" />
          <span :class="locale !== lang.code ? 'ml-8' : ''">
            {{ lang.name }}
          </span>
        </DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuPortal>
  </DropdownMenuSub>
</template>
