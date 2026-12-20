<script setup lang="ts">
import { Coffee, CreditCard, HeartHandshake, ShieldCheck, Snowflake, Utensils, Wifi } from "lucide-vue-next";
import type { CultureView } from "@/content";

defineProps<{ guide: CultureView }>();

const iconMap: Record<string, any> = {
  climate: Snowflake,
  food: Utensils,
  payment: CreditCard,
  transport: Coffee,
  etiquette: HeartHandshake,
  safety: ShieldCheck,
  network: Wifi,
};
</script>

<template>
  <article class="glass card-hover overflow-hidden">
    <div class="relative h-36 overflow-hidden">
      <img :src="guide.cover" :alt="guide.title" class="h-full w-full object-cover" loading="lazy" />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900/70 to-transparent"></div>
      <span class="absolute bottom-3 left-3 grid h-9 w-9 place-items-center rounded-xl bg-white/90 text-ice-700">
        <component :is="iconMap[guide.topic] || Coffee" class="h-4 w-4" />
      </span>
    </div>

    <div class="p-5">
      <h3 class="text-lg font-bold text-ice-900">{{ guide.title }}</h3>
      <p class="mt-2 text-sm leading-relaxed text-muted">{{ guide.summary }}</p>

      <ul class="mt-4 space-y-3">
        <li v-for="tip in guide.tips" :key="tip.title" class="rounded-xl bg-ice-50/70 p-3">
          <p class="text-sm font-semibold text-ice-700">{{ tip.title }}</p>
          <p class="mt-1 text-sm leading-relaxed text-muted">{{ tip.text }}</p>
        </li>
      </ul>

      <div v-if="guide.phrases.length" class="mt-4 grid gap-2">
        <p class="text-xs font-semibold uppercase tracking-[0.14em] text-aurora">Phrases</p>
        <div v-for="p in guide.phrases" :key="p.local" class="flex flex-wrap items-baseline gap-2 text-sm">
          <span class="font-bold text-ice-900">{{ p.local }}</span>
          <span class="text-xs italic text-muted">{{ p.roman }}</span>
          <span class="text-sm text-muted">— {{ p.meaning }}</span>
        </div>
      </div>
    </div>
  </article>
</template>
