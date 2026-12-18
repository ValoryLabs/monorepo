<script setup lang="ts">
import { definePageMeta, useHead, useRouter } from '#imports'
import { Valory } from '@/components/shared/icons'
import { Button } from '@/components/ui/button'
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'not-supported' })

const router = useRouter()
const { t } = useI18n()

useHead({
  title: t('pages.not-supported'),
})
</script>

<template>
  <div class="inline-flex h-screen w-screen items-center">
    <div class="m-auto flex items-center justify-center">
      <div class="container flex flex-col content-center items-center justify-center gap-3">
        <div class="relative flex flex-row items-center gap-2">
          <Valory class="text-[#ff0016] size-9.5" />
          <Valory class="text-[#ff0016] size-24 absolute left-0 blur-[120px]" />
        </div>
        <div class="flex flex-col items-center justify-center gap-4 py-3">
          <span class="text-valory text-lg font-bold uppercase">
            {{ t('components.not-supported.title') }}
          </span>
          <span class="text-center whitespace-pre-wrap">
            {{ t('components.not-supported.description') }}
          </span>
          <Button variant="secondary" @click="router.push({ name: 'home' })" class="mt-2">
            {{ t('components.404.home') }}
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
