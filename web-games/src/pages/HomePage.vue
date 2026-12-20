<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { ArrowRight, CalendarDays, Compass, MountainSnow, Sparkles, Trophy } from "lucide-vue-next";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import StatCounter from "@/components/StatCounter.vue";
import VenueCard from "@/components/VenueCard.vue";
import ItineraryCard from "@/components/ItineraryCard.vue";
import SubscribeForm from "@/components/SubscribeForm.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));
const event = computed(() => content.value.eventInfo);

useSeo({
  title: `${t("meta.siteName")} — ${t("meta.tagline")}`,
  description: event.value.summary,
  locale,
  path: "/",
  image: event.value.cover,
});

const pillars = computed(() => [
  { key: "games", icon: Trophy, to: `/${locale}/games`, title: t("home.pillars.games.title"), text: t("home.pillars.games.text") },
  { key: "venues", icon: Compass, to: `/${locale}/venues`, title: t("home.pillars.venues.title"), text: t("home.pillars.venues.text") },
  { key: "living", icon: Sparkles, to: `/${locale}/living`, title: t("home.pillars.living.title"), text: t("home.pillars.living.text") },
  { key: "explore", icon: MountainSnow, to: `/${locale}/explore`, title: t("home.pillars.explore.title"), text: t("home.pillars.explore.text") },
]);

const stats = computed(() => [
  { value: event.value.nations, label: t("home.stats.nations") },
  { value: event.value.athletes, label: t("home.stats.athletes") },
  { value: event.value.sports, label: t("home.stats.sports") },
  { value: content.value.venues.length, label: t("home.stats.venues") },
]);

const featuredVenues = computed(() => content.value.venues.slice(0, 3));
</script>

<template>
  <div>
    <HeroBanner
      :kicker="$t('home.kicker')"
      :title="event.editionName"
      :text="event.summary"
      :image="MEDIA.heroHome"
      :primary-label="$t('home.ctaPrimary')"
      :primary-to="`/${locale}/subscribe`"
      :secondary-label="$t('home.ctaSecondary')"
      :secondary-to="`/${locale}/games`"
      :countdown-target="event.countdownTarget"
      :countdown-label="$t('home.countdownLabel')"
    />

    <!-- 四大板块入口 -->
    <section class="container-page py-16 sm:py-20">
      <RevealSection>
        <SectionHeading :title="$t('home.pillarsTitle')" :text="$t('home.pillarsSubtitle')" align="center" />
      </RevealSection>

      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <RevealSection v-for="(pillar, index) in pillars" :key="pillar.key" :delay="index * 80">
          <RouterLink :to="pillar.to" class="glass card-hover block h-full p-6">
            <span class="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-ice-500 to-aurora text-white">
              <component :is="pillar.icon" class="h-5 w-5" />
            </span>
            <h3 class="mt-4 text-lg font-bold text-ice-900">{{ pillar.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">{{ pillar.text }}</p>
            <span class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ice-500">
              {{ $t("common.learnMore") }}
              <ArrowRight class="h-4 w-4" />
            </span>
          </RouterLink>
        </RevealSection>
      </div>
    </section>

    <!-- 赛事数字 -->
    <section class="bg-ice-50/70 py-14">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :title="$t('home.statsTitle')" align="center" />
        </RevealSection>
        <div class="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <RevealSection v-for="(stat, index) in stats" :key="stat.label" :delay="index * 80">
            <StatCounter :value="stat.value" :label="stat.label" />
          </RevealSection>
        </div>
      </div>
    </section>

    <!-- 精选场馆 -->
    <section class="container-page py-16 sm:py-20">
      <RevealSection>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading :title="$t('home.venuesTitle')" :text="$t('venues.subtitle')" />
          <RouterLink :to="`/${locale}/venues`" class="btn-ghost">
            {{ $t("common.viewAll") }}
            <ArrowRight class="h-4 w-4" />
          </RouterLink>
        </div>
      </RevealSection>

      <div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RevealSection v-for="(venue, index) in featuredVenues" :key="venue.slug" :delay="index * 80">
          <VenueCard :venue="venue" :to="`/${locale}/venues/${venue.slug}`" />
        </RevealSection>
      </div>
    </section>

    <!-- 行程预览 -->
    <section class="bg-gradient-to-b from-ice-50 to-canvas py-16 sm:py-20">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :title="$t('home.itineraryTitle')" :text="$t('itineraries.subtitle')" />
        </RevealSection>
        <div class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <RevealSection v-for="(item, index) in content.itineraries" :key="item.slug" :delay="index * 80">
            <ItineraryCard :itinerary="item" />
          </RevealSection>
        </div>
      </div>
    </section>

    <!-- 订阅 CTA -->
    <section class="container-page py-16">
      <div class="relative overflow-hidden rounded-xl2 bg-ice-900">
        <img :src="event.cover" alt="" class="absolute inset-0 h-full w-full object-cover opacity-25" loading="lazy" />
        <div class="relative grid gap-8 p-8 sm:p-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p class="eyebrow">
              <CalendarDays class="mr-1 inline h-3.5 w-3.5" />{{ event.startDate }} — {{ event.endDate }}
            </p>
            <h2 class="mt-3 text-2xl font-bold text-white sm:text-3xl">{{ $t("home.ctaTitle") }}</h2>
            <p class="mt-3 max-w-lg text-sm leading-relaxed text-white/75">{{ $t("home.ctaText") }}</p>
          </div>
          <div class="glass p-5">
            <SubscribeForm compact section="home" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
