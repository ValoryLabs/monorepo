<script setup lang="ts">
import type { AgentRole } from '@/utils/agentRoles'

defineProps<{
  role: AgentRole
}>()

const maskId = `val-role-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <mask :id="maskId">
        <rect width="24" height="24" fill="white" />
        <!-- Duelist: bold diagonal X carving a circle into 4 quadrants -->
        <template v-if="role === 'duelist'">
          <path
            d="M3 3L21 21M21 3L3 21"
            stroke="black"
            stroke-width="3.6"
            stroke-linecap="square"
          />
        </template>
        <!-- Initiator: sharp diagonal lightning bolt slicing through the circle -->
        <template v-else-if="role === 'initiator'">
          <path
            d="M3.5 3.5L13.5 11.2L10.5 12.8L20.5 20.5"
            stroke="black"
            stroke-width="3.4"
            stroke-linejoin="miter"
            stroke-linecap="square"
          />
        </template>
        <!-- Controller: stacked upward chevrons carved inside the circle -->
        <template v-else-if="role === 'controller'">
          <path
            d="M2.5 12.5L12 4.6L21.5 12.5"
            stroke="black"
            stroke-width="3"
            stroke-linejoin="miter"
            stroke-linecap="square"
          />
          <path
            d="M2.5 20.1L12 12.2L21.5 20.1"
            stroke="black"
            stroke-width="3"
            stroke-linejoin="miter"
            stroke-linecap="square"
          />
        </template>
        <!-- Sentinel: inverted triangle outline carved from the circle -->
        <template v-else>
          <polygon
            points="12,19.4 4.4,6.4 19.6,6.4"
            fill="none"
            stroke="black"
            stroke-width="2.9"
            stroke-linejoin="round"
          />
        </template>
      </mask>
    </defs>
    <circle cx="12" cy="12" r="11" fill="currentColor" :mask="`url(#${maskId})`" />
  </svg>
</template>
