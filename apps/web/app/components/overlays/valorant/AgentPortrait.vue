<script setup lang="ts">
import type { SessionMatch } from '@/constants/valorantSession'
const props = defineProps<{ game: SessionMatch }>()
const failed = ref(false)
watch(
  () => props.game.agentId,
  () => {
    failed.value = false
  },
)
</script>
<template>
  <span
    class="inline-grid shrink-0 place-items-center overflow-hidden rounded-md bg-white/10"
    :title="game.agent"
  >
    <img
      v-if="!failed"
      class="size-full object-cover"
      :src="`https://media.valorant-api.com/agents/${game.agentId.toLowerCase()}/displayicon.png`"
      :alt="game.agent"
      @error="failed = true"
    />
    <b v-else>{{ game.agent.slice(0, 2) }}</b>
  </span>
</template>
