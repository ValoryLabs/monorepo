<script setup lang="ts">
definePageMeta({
  name: 'status',
  layout: false,
  middleware: () => navigateTo('https://status.valory.su/', { external: true }),
})
</script>

<template>
  <a href="https://status.valory.su/">Valory status</a>
</template>
