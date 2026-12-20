<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ArrowRight, CalendarRange } from "lucide-vue-next";
import type { ItineraryView } from "@/content";

defineProps<{ itinerary: ItineraryView }>();
const { t } = useI18n();
</script>

<template>
  <article class="glass card-hover overflow-hidden">
    <div class="relative h-44 overflow-hidden">
      <img :src="itinerary.cover" :alt="itinerary.title" class="h-full w-full object-cover" loading="lazy" />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900/70 to-transparent"></div>
      <span class="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ice-700">
        {{ itinerary.days }} {{ t("itineraries.days") }}
      </span>
      <span class="absolute bottom-3 right-3 rounded-full bg-ice-500 px-2.5 py-1 text-[11px] font-semibold text-white">
        {{ t(`itineraries.theme.${itinerary.theme}`) }}
      </span>
    </div>

    <div class="p-5">
      <h3 class="text-lg font-bold text-ice-900">{{ itinerary.title }}</h3>
      <p class="mt-2 text-sm leading-relaxed text-muted">{{ itinerary.summary }}</p>

      <ul class="mt-4 space-y-1.5">
        <li v-for="h in itinerary.highlights" :key="h" class="flex items-center gap-2 text-sm text-ice-700">
          <CalendarRange class="h-4 w-4 text-aurora" />
          {{ h }}
        </li>
      </ul>

      <details class="group mt-4">
        <summary class="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-ice-500">
          {{ t("common.readMore") }}
          <ArrowRight class="h-4 w-4 transition group-open:rotate-90" />
        </summary>
        <div class="mt-4 space-y-4">
          <div v-for="day in itinerary.dayPlans" :key="day.day" class="border-l-2 border-ice-200 pl-4">
            <p class="text-xs font-semibold uppercase tracking-wide text-aurora">
              {{ t("itineraries.day") }} {{ day.day }} · {{ day.title }}
            </p>
            <ul class="mt-2 space-y-2">
              <li v-for="item in day.items" :key="item.time" class="text-sm text-muted">
                <span class="tnum font-semibold text-ice-700">{{ item.time }}</span>
                — {{ item.title }}
                <span class="block text-xs text-muted/80">{{ item.desc }}</span>
              </li>
            </ul>
          </div>
        </div>
      </details>
    </div>
  </article>
</template>
