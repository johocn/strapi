<script setup lang="ts">
import { ArrowRight, Users, Clock, Accessibility } from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import type { VenueView } from "@/content";

defineProps<{ venue: VenueView; to: string }>();
const { t } = useI18n();
</script>

<template>
  <RouterLink :to="to" class="glass card-hover group block overflow-hidden">
    <div class="relative h-44 overflow-hidden">
      <img :src="venue.cover" :alt="venue.title" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900/70 to-transparent"></div>
      <span class="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ice-700">
        {{ venue.district }}
      </span>
    </div>

    <div class="p-5">
      <h3 class="text-lg font-bold text-ice-900">{{ venue.title }}</h3>
      <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{{ venue.summary }}</p>

      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ice-700">
        <span class="inline-flex items-center gap-1"><Users class="h-3.5 w-3.5" />{{ venue.capacity.toLocaleString() }}</span>
        <span class="inline-flex items-center gap-1"><Clock class="h-3.5 w-3.5" />{{ venue.minutesFromCenter }} {{ t("common.minutes") }}</span>
        <span v-if="venue.accessible" class="inline-flex items-center gap-1"><Accessibility class="h-3.5 w-3.5" />{{ t("venues.access") }}</span>
      </div>

      <div class="mt-4 flex flex-wrap gap-1.5">
        <span v-for="s in venue.sports" :key="s" class="chip cursor-default">{{ s }}</span>
      </div>

      <span class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ice-500">
        {{ t("common.learnMore") }}
        <ArrowRight class="h-4 w-4 transition group-hover:translate-x-1" />
      </span>
    </div>
  </RouterLink>
</template>
