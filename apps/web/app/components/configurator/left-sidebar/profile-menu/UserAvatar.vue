<script setup lang="ts">
const props = defineProps<{
  avatar_url?: string | null
}>()
</script>

<template>
  <img
    class="size-8 rounded-sm bg-neutral-500"
    :src="props.avatar_url ?? undefined"
    alt="user avatar"
  />
</template>
