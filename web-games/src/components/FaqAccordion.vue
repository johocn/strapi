<script setup lang="ts">
import { ChevronDown } from "lucide-vue-next";

defineProps<{ items: { q: string; a: string }[] }>();
</script>

<template>
  <div class="glass divide-y divide-ice-100 overflow-hidden">
    <details v-for="item in items" :key="item.q" class="group p-5">
      <summary class="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-ice-900">
        {{ item.q }}
        <ChevronDown class="h-4 w-4 shrink-0 text-ice-500 transition group-open:rotate-180" />
      </summary>
      <p class="mt-3 text-sm leading-relaxed text-muted">{{ item.a }}</p>
    </details>
  </div>
</template>
