<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { Accessibility, ArrowLeft, ArrowRight, Bus, Clock, MapPin, Navigation, Users } from "lucide-vue-next";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import LeafletMap from "@/components/LeafletMap.vue";
import GalleryStrip from "@/components/GalleryStrip.vue";
import AttractionCard from "@/components/AttractionCard.vue";
import HotelCard from "@/components/HotelCard.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";

const { t } = useI18n();
const route = useRoute();
const locale = usePageLocale();
const slug = String(route.meta.slug || route.params.slug || "");
const content = computed(() => loadContent(locale));

const venue = computed(() => content.value.venues.find((v) => v.slug === slug));
const paragraphs = computed(() => (venue.value?.body || "").split("\n\n").filter(Boolean));
const nearbyAttractions = computed(() =>
  content.value.attractions.filter((a) => venue.value?.nearbyAttractions.includes(a.slug)),
);
const nearbyHotels = computed(() => content.value.hotels.filter((h) => venue.value?.nearbyHotels.includes(h.slug)));

useSeo({
  title: venue.value ? `${venue.value.title} — ${t("venues.title")}` : t("venues.notFound"),
  description: venue.value?.summary || t("venues.subtitle"),
  locale,
  path: `/venues/${slug}`,
  image: venue.value?.cover,
});

const facts = computed(() =>
  venue.value
    ? [
        { icon: Users, label: t("venues.capacity"), value: venue.value.capacity.toLocaleString() },
        { icon: MapPin, label: t("common.district"), value: venue.value.district },
        { icon: Clock, label: t("venues.centerMinutes"), value: `${venue.value.minutesFromCenter} ${t("common.minutes")}` },
        { icon: Navigation, label: t("venues.metro"), value: venue.value.metro },
        { icon: Bus, label: t("venues.shuttle"), value: venue.value.shuttle },
      ]
    : [],
);
</script>

<template>
  <div v-if="venue">
    <!-- Hero -->
    <section class="relative h-[320px] overflow-hidden sm:h-[420px]">
      <img :src="venue.cover" :alt="venue.title" class="h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-ice-900 via-ice-900/60 to-transparent"></div>
      <div class="container-page absolute inset-x-0 bottom-0 pb-8">
        <RouterLink :to="`/${locale}/venues`" class="inline-flex items-center gap-1 text-sm text-white/80 hover:text-white">
          <ArrowLeft class="h-4 w-4" />{{ $t("common.back") }}
        </RouterLink>
        <h1 class="mt-3 text-3xl font-bold text-white sm:text-4xl">{{ venue.title }}</h1>
        <div class="mt-3 flex flex-wrap gap-1.5">
          <span v-for="s in venue.sports" :key="s" class="chip cursor-default">{{ s }}</span>
        </div>
      </div>
    </section>

    <!-- 关键信息 -->
    <section class="container-page py-10">
      <RevealSection>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div v-for="fact in facts" :key="fact.label" class="glass flex items-start gap-3 p-4">
            <component :is="fact.icon" class="mt-0.5 h-4 w-4 shrink-0 text-aurora" />
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ fact.label }}</p>
              <p class="mt-1 text-sm text-ink">{{ fact.value }}</p>
            </div>
          </div>
          <div class="glass flex items-start gap-3 p-4">
            <Accessibility class="mt-0.5 h-4 w-4 shrink-0 text-aurora" />
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ $t("venues.access") }}</p>
              <p class="mt-1 text-sm text-ink">{{ venue.accessibilityNotes }}</p>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>

    <!-- 正文 + 地图 -->
    <section class="container-page pb-12">
      <div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <RevealSection>
          <div class="glass p-7">
            <h2 class="text-xl font-bold text-ice-900">{{ venue.summary }}</h2>
            <div class="mt-4 space-y-4 text-sm leading-relaxed text-muted">
              <p v-for="(p, index) in paragraphs" :key="index">{{ p }}</p>
            </div>
            <p class="mt-5 rounded-xl bg-ice-50 p-4 text-sm text-ice-700">{{ venue.addressEn }}</p>
            <p class="mt-2 rounded-xl bg-ice-50 p-4 text-sm text-muted" dir="auto">{{ venue.addressLocal }}</p>
          </div>
        </RevealSection>

        <RevealSection :delay="80">
          <div class="space-y-4">
            <h2 class="text-xl font-bold text-ice-900">{{ $t("venues.mapTitle") }}</h2>
            <LeafletMap :lat="venue.lat" :lng="venue.lng" :title="venue.title" />
            <GalleryStrip :images="venue.gallery" :title="venue.title" />
          </div>
        </RevealSection>
      </div>
    </section>

    <!-- 住这片区（选址锚点：先定住宿） -->
    <section v-if="nearbyHotels.length" class="container-page py-14">
      <RevealSection>
        <SectionHeading
          :eyebrow="venue.stayAreaLabel"
          :title="$t('venues.stayAreaTitle')"
          :text="venue.stayIntro || $t('venues.stayAreaHint')"
        />
      </RevealSection>
      <div class="mt-8 grid gap-6 md:grid-cols-2">
        <RevealSection v-for="(hotel, index) in nearbyHotels" :key="hotel.slug" :delay="index * 80">
          <HotelCard :hotel="hotel" />
        </RevealSection>
      </div>
      <RevealSection :delay="120" class="mt-8">
        <RouterLink :to="`/${locale}/stay?venue=${venue.slug}`" class="btn-ghost">
          {{ $t("nav.stay") }}
          <ArrowRight class="h-4 w-4" />
        </RouterLink>
      </RevealSection>
    </section>

    <!-- 看完去哪 -->
    <section v-if="nearbyAttractions.length" class="bg-ice-50/70 py-14">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :title="$t('venues.afterMatchTitle')" :text="$t('venues.nearbyAttractions')" />
        </RevealSection>
        <div class="mt-8 grid gap-6 md:grid-cols-2">
          <RevealSection v-for="(item, index) in nearbyAttractions" :key="item.slug" :delay="index * 80">
            <AttractionCard :attraction="item" :to="`/${locale}/explore/${item.slug}`" />
          </RevealSection>
        </div>
      </div>
    </section>
  </div>

  <div v-else class="container-page py-32 text-center">
    <h1 class="text-2xl font-bold text-ice-900">{{ $t("venues.notFound") }}</h1>
    <RouterLink :to="`/${locale}/venues`" class="btn-primary mt-6">{{ $t("common.back") }}</RouterLink>
  </div>
</template>
