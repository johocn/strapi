<script setup lang="ts">
defineProps<{ images: string[]; title: string }>();
</script>

<template>
  <div v-if="images && images.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3">
    <div
      v-for="(src, index) in images"
      :key="src"
      class="overflow-hidden rounded-xl border border-ice-100"
      :class="index === 0 ? 'col-span-2 sm:col-span-1' : ''"
    >
      <img :src="src" :alt="`${title} ${index + 1}`" class="h-40 w-full object-cover transition duration-500 hover:scale-105" loading="lazy" />
    </div>
  </div>
</template>
