<script setup lang="ts">
import { Preview } from './preview'
import { Profile } from './profile'
</script>

<template>
  <div class="scrollbar-thin overflow-y-auto overscroll-contain p-4 sm:p-6">
    <Profile />
    <hr class="my-5 border-white/8 sm:my-6" />
    <Preview />
  </div>
</template>
