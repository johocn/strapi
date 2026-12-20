<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import FilterChips from "@/components/FilterChips.vue";
import AttractionCard from "@/components/AttractionCard.vue";
import ItineraryCard from "@/components/ItineraryCard.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));
const season = ref("all");

const seasonOptions = computed(() => [
  { value: "all", label: t("common.all") },
  { value: "spring", label: t("explore.seasons.spring") },
  { value: "summer", label: t("explore.seasons.summer") },
  { value: "autumn", label: t("explore.seasons.autumn") },
  { value: "winter", label: t("explore.seasons.winter") },
]);

const filtered = computed(() =>
  season.value === "all"
    ? content.value.attractions
    : content.value.attractions.filter((a) => a.seasonTags.includes(season.value)),
);

useSeo({
  title: `${t("explore.title")} — ${t("meta.siteName")}`,
  description: t("explore.subtitle"),
  locale,
  path: "/explore",
  image: img("cc-explore-cover", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.explore')"
      :title="$t('explore.title')"
      :text="$t('explore.subtitle')"
      :image="MEDIA.heroExplore"
      :primary-label="$t('nav.itineraries')"
      :primary-to="`/${locale}/itineraries`"
      :secondary-label="$t('nav.stay')"
      :secondary-to="`/${locale}/stay`"
    />

    <section class="container-page py-12">
      <RevealSection>
        <div class="glass flex flex-wrap items-center gap-3 p-5">
          <span class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("explore.seasonTitle") }}</span>
          <FilterChips v-model="season" :options="seasonOptions" />
        </div>
      </RevealSection>

      <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RevealSection v-for="(item, index) in filtered" :key="item.slug" :delay="index * 70">
          <AttractionCard :attraction="item" :to="`/${locale}/explore/${item.slug}`" />
        </RevealSection>
      </div>
    </section>

    <section class="bg-gradient-to-b from-ice-50 to-canvas py-14">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :title="$t('itineraries.title')" :text="$t('itineraries.subtitle')" />
        </RevealSection>
        <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <RevealSection v-for="(item, index) in content.itineraries" :key="item.slug" :delay="index * 70">
            <ItineraryCard :itinerary="item" />
          </RevealSection>
        </div>
      </div>
    </section>
  </div>
</template>
