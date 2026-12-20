<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import ItineraryCard from "@/components/ItineraryCard.vue";
import SubscribeForm from "@/components/SubscribeForm.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));

useSeo({
  title: `${t("itineraries.title")} — ${t("meta.siteName")}`,
  description: t("itineraries.subtitle"),
  locale,
  path: "/itineraries",
  image: img("cc-itin-cover", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.itineraries')"
      :title="$t('itineraries.title')"
      :text="$t('itineraries.subtitle')"
      :image="MEDIA.heroItineraries"
      :primary-label="$t('nav.subscribe')"
      :primary-to="`/${locale}/subscribe`"
      :secondary-label="$t('nav.games')"
      :secondary-to="`/${locale}/games`"
    />

    <section class="container-page py-14">
      <div class="grid gap-6 lg:grid-cols-3">
        <RevealSection v-for="(item, index) in content.itineraries" :key="item.slug" :delay="index * 80">
          <ItineraryCard :itinerary="item" />
        </RevealSection>
      </div>
    </section>

    <section class="bg-ice-50/70 py-14">
      <div class="container-page grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <h2 class="section-title">{{ $t("itineraries.cta") }}</h2>
          <p class="mt-3 max-w-md text-sm leading-relaxed text-muted">{{ $t("subscribe.subtitle") }}</p>
        </div>
        <SubscribeForm compact section="itineraries" />
      </div>
    </section>
  </div>
</template>
