<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { OVERLAY_LANGUAGES, resolveOverlayLocale } from '@/utils/overlayI18n'
import { ChevronsUpDown } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

defineProps<{ id?: string }>()
const value = defineModel<string>({ required: true })

const { t, locale } = useI18n()

const activeFlag = computed(() => {
  const resolved = resolveOverlayLocale(value.value, locale.value)
  return OVERLAY_LANGUAGES.find((lang) => lang.code === resolved)?.flag ?? '/flags/en.svg'
})

const activeLabel = computed(() => {
  if (value.value === 'auto') {
    return t('sidebar.configuration.settings.overlayLanguageAuto')
  }
  return OVERLAY_LANGUAGES.find((lang) => lang.code === value.value)?.name ?? 'English'
})
</script>

<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <button
        :id="id"
        type="button"
        class="border-input bg-background hover:bg-accent/50 flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-3 text-sm transition-colors data-[state=open]:border-white/25 data-[state=open]:bg-white/5"
      >
        <span class="truncate">{{ activeLabel }}</span>
        <span class="flex shrink-0 items-center gap-2">
          <img :src="activeFlag" alt="" class="size-4 shrink-0 rounded-full object-cover" />
          <ChevronsUpDown class="size-3.5 opacity-50" />
        </span>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent
      align="end"
      class="max-h-80 w-[var(--reka-dropdown-menu-trigger-width)] min-w-44 overflow-y-auto"
    >
      <DropdownMenuLabel>
        {{ t('sidebar.configuration.settings.overlayLanguage') }}
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuRadioGroup v-model="value">
        <DropdownMenuRadioItem
          value="auto"
          class="flex min-h-9 cursor-pointer items-center justify-between gap-2 pr-2.5"
        >
          <span class="flex-1 truncate">
            {{ t('sidebar.configuration.settings.overlayLanguageAuto') }}
          </span>
          <img
            :src="
              OVERLAY_LANGUAGES.find((lang) => lang.code === resolveOverlayLocale('auto', locale))
                ?.flag ?? '/flags/en.svg'
            "
            alt=""
            class="ml-auto size-4 shrink-0 rounded-full object-cover opacity-80"
          />
        </DropdownMenuRadioItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioItem
          v-for="lang in OVERLAY_LANGUAGES"
          :key="lang.code"
          :value="lang.code"
          :lang="lang.code"
          class="flex min-h-9 cursor-pointer items-center justify-between gap-2 pr-2.5"
        >
          <span class="flex-1 truncate">{{ lang.name }}</span>
          <img
            :src="lang.flag"
            alt=""
            class="ml-auto size-4 shrink-0 rounded-full object-cover"
          />
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
