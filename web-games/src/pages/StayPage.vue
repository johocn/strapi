<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { ArrowRight, Info } from "lucide-vue-next";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import FilterChips from "@/components/FilterChips.vue";
import HotelCard from "@/components/HotelCard.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const route = useRoute();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));

const level = ref("all");
/** 场馆即选址锚点：支持从场馆页带 ?venue=slug 直达 */
const venueFilter = ref<string>(String(route.query.venue || "all"));

watch(
  () => route.query.venue,
  (value) => {
    venueFilter.value = String(value || "all");
  },
);

const levelOptions = computed(() => [
  { value: "all", label: t("common.all") },
  { value: "budget", label: t("stay.budget") },
  { value: "mid", label: t("stay.mid") },
  { value: "luxury", label: t("stay.luxury") },
]);

const venueOptions = computed(() => [
  { value: "all", label: t("venues.allVenues") },
  ...content.value.venues.map((v) => ({ value: v.slug, label: v.title })),
]);

const filtered = computed(() => {
  let list = content.value.hotels;
  if (level.value !== "all") list = list.filter((h) => h.priceLevel === level.value);
  if (venueFilter.value !== "all") {
    const venue = content.value.venues.find((v) => v.slug === venueFilter.value);
    if (venue) list = list.filter((h) => venue.nearbyHotels.includes(h.slug));
  }
  // 默认按「距场馆分钟数」升序，突出选址价值
  return [...list].sort((a, b) => a.transportMinutes - b.transportMinutes);
});

const notes = computed(() => t("stay.notes") as unknown as string[]);

useSeo({
  title: `${t("stay.title")} — ${t("meta.siteName")}`,
  description: t("stay.subtitle"),
  locale,
  path: "/stay",
  image: img("cc-stay-cover", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.stay')"
      :title="$t('stay.title')"
      :text="$t('stay.subtitle')"
      :image="MEDIA.heroStay"
      :primary-label="$t('nav.subscribe')"
      :primary-to="`/${locale}/subscribe`"
      :secondary-label="$t('nav.venues')"
      :secondary-to="`/${locale}/venues`"
    />

    <section class="container-page py-12">
      <RevealSection>
        <div class="glass flex flex-col gap-4 p-5">
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("stay.title") }}</span>
            <FilterChips v-model="level" :options="levelOptions" />
          </div>
          <div class="flex flex-wrap items-center gap-3 border-t border-ice-100 pt-4">
            <span class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("stay.filterVenue") }}</span>
            <FilterChips v-model="venueFilter" :options="venueOptions" />
          </div>
          <p class="text-xs text-muted">{{ $t("stay.sortByTime") }} · {{ filtered.length }}</p>
        </div>
      </RevealSection>

      <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RevealSection v-for="(hotel, index) in filtered" :key="hotel.slug" :delay="index * 70">
          <HotelCard :hotel="hotel" />
        </RevealSection>
      </div>

      <div v-if="!filtered.length" class="glass mt-8 p-10 text-center">
        <p class="text-sm text-muted">{{ $t("common.all") }}</p>
        <button class="btn-primary mt-4" @click="level = 'all'; venueFilter = 'all'">
          {{ $t("common.viewAll") }}
          <ArrowRight class="h-4 w-4" />
        </button>
      </div>
    </section>

    <section class="container-page pb-16">
      <RevealSection>
        <SectionHeading :title="$t('stay.notesTitle')" />
      </RevealSection>
      <RevealSection :delay="80" class="mt-6">
        <div class="glass divide-y divide-ice-100">
          <div v-for="(note, index) in notes" :key="index" class="flex gap-3 p-5">
            <Info class="mt-0.5 h-4 w-4 shrink-0 text-aurora" />
            <p class="text-sm leading-relaxed text-muted">{{ note }}</p>
          </div>
        </div>
      </RevealSection>
    </section>
  </div>
</template>
