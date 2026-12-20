<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Clock, MapPin, Ticket } from "lucide-vue-next";
import type { AttractionView } from "@/content";

defineProps<{ attraction: AttractionView; to: string }>();
const { t } = useI18n();
</script>

<template>
  <RouterLink :to="to" class="glass card-hover group block overflow-hidden">
    <div class="relative h-48 overflow-hidden">
      <img
        :src="attraction.cover"
        :alt="attraction.title"
        class="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        loading="lazy"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900/70 to-transparent"></div>
      <span
        v-if="attraction.isHighlight"
        class="absolute right-3 top-3 rounded-full bg-energy px-2.5 py-1 text-[11px] font-semibold text-white"
      >
        {{ t("explore.highlightsTitle") }}
      </span>
      <span class="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ice-700">
        {{ attraction.durationHours }} {{ t("common.hours") }}
      </span>
    </div>

    <div class="p-5">
      <h3 class="text-lg font-bold text-ice-900">{{ attraction.title }}</h3>
      <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{{ attraction.summary }}</p>

      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ice-700">
        <span class="inline-flex items-center gap-1"><MapPin class="h-3.5 w-3.5" />{{ attraction.distanceKm }} {{ t("common.km") }}</span>
        <span class="inline-flex items-center gap-1"><Ticket class="h-3.5 w-3.5" />{{ attraction.ticketPriceRange }}</span>
        <span class="inline-flex items-center gap-1"><Clock class="h-3.5 w-3.5" />{{ attraction.bestSeason }}</span>
      </div>

      <div class="mt-4 flex flex-wrap gap-1.5">
        <span v-for="s in attraction.seasonTags" :key="s" class="chip cursor-default">{{ t(`explore.seasons.${s}`) }}</span>
      </div>
    </div>
  </RouterLink>
</template>
