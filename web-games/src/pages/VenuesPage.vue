<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { ArrowRight } from "lucide-vue-next";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import FilterChips from "@/components/FilterChips.vue";
import VenueCard from "@/components/VenueCard.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));

const sportFilter = ref("all");
const districtFilter = ref("all");

const sportOptions = computed(() => [
  { value: "all", label: t("common.all") },
  ...Array.from(new Set(content.value.venues.flatMap((v) => v.sports))).map((s) => ({ value: s, label: s })),
]);

const districtOptions = computed(() => [
  { value: "all", label: t("common.all") },
  ...Array.from(new Set(content.value.venues.map((v) => v.district))).map((d) => ({ value: d, label: d })),
]);

const filtered = computed(() =>
  content.value.venues.filter(
    (v) =>
      (sportFilter.value === "all" || v.sports.includes(sportFilter.value)) &&
      (districtFilter.value === "all" || v.district === districtFilter.value),
  ),
);

useSeo({
  title: `${t("venues.title")} — ${t("meta.siteName")}`,
  description: t("venues.subtitle"),
  locale,
  path: "/venues",
  image: img("cc-venues-hero", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.venues')"
      :title="$t('venues.title')"
      :text="$t('venues.subtitle')"
      :image="MEDIA.heroVenues"
      :primary-label="$t('nav.itineraries')"
      :primary-to="`/${locale}/itineraries`"
      :secondary-label="$t('nav.games')"
      :secondary-to="`/${locale}/games`"
    />

    <section class="container-page py-12">
      <RevealSection>
        <div class="glass flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("venues.filterSport") }}</span>
            <FilterChips v-model="sportFilter" :options="sportOptions" />
          </div>
          <div class="flex flex-wrap items-center gap-2 sm:border-l sm:border-ice-100 sm:pl-4">
            <span class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("venues.filterDistrict") }}</span>
            <FilterChips v-model="districtFilter" :options="districtOptions" />
          </div>
        </div>
      </RevealSection>

      <p class="mt-6 text-sm text-muted">{{ filtered.length }} · {{ $t("venues.title") }}</p>

      <div class="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RevealSection v-for="(venue, index) in filtered" :key="venue.slug" :delay="index * 60">
          <VenueCard :venue="venue" :to="`/${locale}/venues/${venue.slug}`" />
        </RevealSection>
      </div>

      <div v-if="!filtered.length" class="glass mt-8 p-10 text-center">
        <p class="text-sm text-muted">{{ $t("venues.notFound") }}</p>
      </div>
    </section>

    <section class="container-page pb-16">
      <RevealSection>
        <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl2 bg-ice-900 p-8">
          <div>
            <h3 class="text-xl font-bold text-white">{{ $t("itineraries.title") }}</h3>
            <p class="mt-2 max-w-md text-sm text-white/75">{{ $t("itineraries.subtitle") }}</p>
          </div>
          <RouterLink :to="`/${locale}/itineraries`" class="btn-primary">
            {{ $t("common.viewAll") }}
            <ArrowRight class="h-4 w-4" />
          </RouterLink>
        </div>
      </RevealSection>
    </section>
  </div>
</template>
