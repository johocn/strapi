<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; text?: string; align?: "left" | "center" }>();
</script>

<template>
  <div :class="align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'">
    <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
    <h2 class="mt-2 section-title">{{ title }}</h2>
    <p v-if="text" class="mt-3 text-base leading-relaxed text-muted">{{ text }}</p>
  </div>
</template>
