<script setup lang="ts">
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { tiers } from '@/constants/valorantSession'

defineProps<{ id: string }>()
const tier = defineModel<number>({ required: true })
const ranks = tiers.map((name, index) => ({ id: index + 3, name }))
</script>

<template>
  <Select v-model="tier">
    <SelectTrigger
      :id="id"
      class="w-full cursor-pointer data-[state=open]:border-white/25 data-[state=open]:bg-white/5 motion-safe:[&>svg]:transition-transform motion-safe:[&>svg]:duration-150 data-[state=open]:[&>svg]:rotate-180"
    >
      <SelectValue class="flex-1">{{ tiers[tier - 3] }}</SelectValue>
      <img :src="`/ranks/${tier}.webp`" class="size-6 object-contain" alt="" />
    </SelectTrigger>
    <SelectContent class="w-[var(--reka-select-trigger-width)]">
      <SelectGroup>
        <SelectItem
          v-for="rank in ranks"
          :key="rank.id"
          :value="rank.id"
          :text-value="rank.name"
          class="cursor-pointer data-[state=checked]:bg-white/10 [&>span:last-child]:flex-1"
        >
          <span>{{ rank.name }}</span>
          <img :src="`/ranks/${rank.id}.webp`" class="ml-auto size-6 object-contain" alt="" />
        </SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
</template>
