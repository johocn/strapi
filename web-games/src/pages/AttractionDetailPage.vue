<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { ArrowLeft, Clock, MapPin, Ticket } from "lucide-vue-next";
import RevealSection from "@/components/RevealSection.vue";
import GalleryStrip from "@/components/GalleryStrip.vue";
import BookingLinks from "@/components/BookingLinks.vue";
import LeafletMap from "@/components/LeafletMap.vue";
import HotelCard from "@/components/HotelCard.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";

const { t } = useI18n();
const route = useRoute();
const locale = usePageLocale();
const slug = String(route.meta.slug || route.params.slug || "");
const content = computed(() => loadContent(locale));

const attraction = computed(() => content.value.attractions.find((a) => a.slug === slug));
const paragraphs = computed(() => (attraction.value?.body || "").split("\n\n").filter(Boolean));
const hotels = computed(() => content.value.hotels.slice(0, 2));

useSeo({
  title: attraction.value ? `${attraction.value.title} — ${t("explore.title")}` : t("explore.title"),
  description: attraction.value?.summary || t("explore.subtitle"),
  locale,
  path: `/explore/${slug}`,
  image: attraction.value?.cover,
});
</script>

<template>
  <div v-if="attraction">
    <section class="relative h-[320px] overflow-hidden sm:h-[420px]">
      <img :src="attraction.cover" :alt="attraction.title" class="h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900 via-ice-900/60 to-transparent"></div>
      <div class="container-page absolute inset-x-0 bottom-0 pb-8">
        <RouterLink :to="`/${locale}/explore`" class="inline-flex items-center gap-1 text-sm text-white/80 hover:text-white">
          <ArrowLeft class="h-4 w-4" />{{ $t("common.back") }}
        </RouterLink>
        <h1 class="mt-3 text-3xl font-bold text-white sm:text-4xl">{{ attraction.title }}</h1>
        <div class="mt-3 flex flex-wrap gap-1.5">
          <span v-for="s in attraction.seasonTags" :key="s" class="chip cursor-default">{{ $t(`explore.seasons.${s}`) }}</span>
        </div>
      </div>
    </section>

    <section class="container-page py-10">
      <div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <RevealSection>
          <div class="glass p-7">
            <h2 class="text-xl font-bold text-ice-900">{{ attraction.summary }}</h2>
            <div class="mt-4 space-y-4 text-sm leading-relaxed text-muted">
              <p v-for="(p, index) in paragraphs" :key="index">{{ p }}</p>
            </div>

            <div class="mt-6 grid gap-3 sm:grid-cols-3">
              <div class="rounded-xl bg-ice-50 p-4">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("common.duration") }}</p>
                <p class="mt-1 inline-flex items-center gap-1 text-sm font-bold text-ice-700">
                  <Clock class="h-4 w-4" />{{ attraction.durationHours }} {{ $t("common.hours") }}
                </p>
              </div>
              <div class="rounded-xl bg-ice-50 p-4">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("common.distance") }}</p>
                <p class="mt-1 inline-flex items-center gap-1 text-sm font-bold text-ice-700">
                  <MapPin class="h-4 w-4" />{{ attraction.distanceKm }} {{ $t("common.km") }}
                </p>
              </div>
              <div class="rounded-xl bg-ice-50 p-4">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("common.tickets") }}</p>
                <p class="mt-1 inline-flex items-center gap-1 text-sm font-bold text-ice-700">
                  <Ticket class="h-4 w-4" />{{ attraction.ticketPriceRange }}
                </p>
              </div>
            </div>

            <div class="mt-6">
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("common.season") }}</p>
              <p class="mt-1 text-sm text-ink">{{ attraction.bestSeason }}</p>
            </div>

            <BookingLinks :links="attraction.bookingLinks" :label="attraction.title" section="explore" class="mt-6" />
          </div>
        </RevealSection>

        <RevealSection :delay="80">
          <div class="space-y-4">
            <h2 class="text-xl font-bold text-ice-900">{{ $t("explore.detailTitle") }}</h2>
            <LeafletMap :lat="attraction.lat" :lng="attraction.lng" :title="attraction.title" :zoom="9" />
            <GalleryStrip :images="attraction.gallery" :title="attraction.title" />
          </div>
        </RevealSection>
      </div>
    </section>

    <section class="container-page pb-16">
      <RevealSection>
        <h2 class="section-title">{{ $t("nav.stay") }}</h2>
      </RevealSection>
      <div class="mt-8 grid gap-6 md:grid-cols-2">
        <RevealSection v-for="(hotel, index) in hotels" :key="hotel.slug" :delay="index * 80">
          <HotelCard :hotel="hotel" />
        </RevealSection>
      </div>
    </section>
  </div>

  <div v-else class="container-page py-32 text-center">
    <h1 class="text-2xl font-bold text-ice-900">{{ $t("notFound.title") }}</h1>
    <RouterLink :to="`/${locale}/explore`" class="btn-primary mt-6">{{ $t("common.back") }}</RouterLink>
  </div>
</template>
