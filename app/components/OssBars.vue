<script setup lang="ts">
import { bars, number } from '#shared/oss'

defineProps<{ values: number[], weeks: string[], label: string }>()
</script>

<template>
  <svg
    role="img"
    :aria-label="$attrs['aria-hidden'] === 'true' ? undefined : `${label} by week from ${weeks[0]}: ${values.map(number).join(', ')}`"
    viewBox="0 0 240 34"
    preserveAspectRatio="none"
    class="w-full fill-current"
  >
    <rect
      v-for="({ x, value, height, opacity }, i) in bars(values)"
      :key="i"
      :x="x"
      :y="33 - height"
      :height="height"
      :opacity="opacity"
      :class="{ 'text-muted': i < 4 || !value }"
      width="15"
      rx="1.8"
    >
      <title>{{ weeks[i] }} · {{ number(value) }} {{ label }}</title>
    </rect>
  </svg>
</template>
