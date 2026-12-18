<script lang="ts" setup>
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AVAILABLE_LOCALES } from '@/i18n'
import { cn } from '@/lib/utils'
import { ChevronDown, ChevronsUpDown, Globe } from 'lucide-vue-next'
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = withDefaults(
  defineProps<{ variant?: 'default' | 'rounded' | 'compact'; class?: HTMLAttributes['class'] }>(),
  {
    variant: 'default',
  },
)

const { t, locale } = useI18n()

const currentLanguage = computed(() => {
  return AVAILABLE_LOCALES.find((lang) => lang.code === locale.value)
})

const currentLanguageName = computed(() => {
  return currentLanguage.value?.name || 'English'
})

const isRounded = computed(() => props.variant === 'rounded')
</script>

<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <button
        v-if="variant === 'compact'"
        class="group/language inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 px-2 text-[13px] text-[#ffffffce] transition-colors duration-160 ease-[ease] pointer-fine:hover:text-white data-[state=open]:text-white max-[381px]:px-1"
        type="button"
        :aria-label="t('components.languageSwitcher') + ', ' + currentLanguageName"
      >
        <Globe :size="16" />
        {{ locale.toUpperCase() }}
        <ChevronDown
          :size="14"
          class="max-[381px]:hidden motion-safe:transition-transform motion-safe:duration-160 motion-safe:ease-out motion-safe:group-data-[state=open]/language:rotate-180"
        />
      </button>
      <Button
        v-else
        :variant="!isRounded ? 'ghost' : 'default'"
        :size="!isRounded ? 'sm' : 'default'"
        :aria-label="t('components.languageSwitcher')"
        :class="
          cn(
            !isRounded
              ? 'gap-2'
              : 'mr-2 rounded-full border border-transparent bg-transparent text-white opacity-50 transition hover:border-white/10 hover:bg-white/10 hover:opacity-100',
            props.class,
          )
        "
      >
        <Globe class="size-4" />
        <span class="text-sm">{{ currentLanguageName }}</span>
        <ChevronsUpDown class="size-4 ml-2" v-if="!isRounded" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-40">
      <DropdownMenuLabel>
        {{ t('components.languageSwitcher') }}
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuRadioGroup v-model="locale">
        <DropdownMenuRadioItem
          v-for="lang of AVAILABLE_LOCALES"
          :key="lang.code"
          :value="lang.code"
          :lang="lang.code"
          class="min-h-10 cursor-pointer"
        >
          {{ lang.name }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
