<script setup lang="ts">
import { definePageMeta, navigateTo } from '#imports'

definePageMeta({
  name: 'status',
  middleware: () => navigateTo('https://status.valory.su/', { external: true }),
})
</script>

<template>
  <a href="https://status.valory.su/">Valory status</a>
</template>
