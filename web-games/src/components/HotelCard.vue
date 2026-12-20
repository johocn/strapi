<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Clock, Languages, Star } from "lucide-vue-next";
import BookingLinks from "./BookingLinks.vue";
import type { HotelView } from "@/content";

defineProps<{ hotel: HotelView }>();
const { t } = useI18n();
</script>

<template>
  <article class="glass card-hover overflow-hidden">
    <div class="relative h-40 overflow-hidden">
      <img :src="hotel.cover" :alt="hotel.title" class="h-full w-full object-cover" loading="lazy" />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900/60 to-transparent"></div>
      <span class="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ice-700">
        {{ t(`stay.${hotel.priceLevel}`) }}
      </span>
    </div>

    <div class="p-5">
      <div class="flex items-start justify-between gap-3">
        <h3 class="text-lg font-bold text-ice-900">{{ hotel.title }}</h3>
        <span class="inline-flex items-center gap-1 text-xs font-semibold text-gold">
          <Star class="h-4 w-4 fill-current" />{{ hotel.starRating }}
        </span>
      </div>

      <p class="mt-2 text-sm font-semibold text-ice-700">{{ hotel.priceRangeText }}</p>
      <p class="mt-2 text-sm leading-relaxed text-muted">{{ hotel.summary }}</p>

      <div class="mt-4 space-y-1.5 text-xs text-ice-700">
        <p class="inline-flex items-center gap-1"><Clock class="h-3.5 w-3.5" />{{ hotel.transportMinutes }} {{ t("common.minutes") }} {{ t("stay.toVenue") }}</p>
        <p v-if="hotel.foreignLanguageService" class="inline-flex items-center gap-1">
          <Languages class="h-3.5 w-3.5" />{{ t("stay.foreignLang") }}
        </p>
      </div>

      <div class="mt-4 flex flex-wrap gap-1.5">
        <span v-for="a in hotel.amenities" :key="a" class="chip cursor-default">{{ a }}</span>
      </div>

      <BookingLinks :links="hotel.bookingLinks" :label="hotel.title" section="stay" class="mt-5" />
    </div>
  </article>
</template>
