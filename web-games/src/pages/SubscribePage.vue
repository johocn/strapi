<script setup lang="ts">
import { useI18n } from "vue-i18n";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import SubscribeForm from "@/components/SubscribeForm.vue";
import FaqAccordion from "@/components/FaqAccordion.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();

const faqs = (t("subscribe.faqs") as unknown as { q: string; a: string }[]) || [];

useSeo({
  title: `${t("subscribe.title")} — ${t("meta.siteName")}`,
  description: t("subscribe.subtitle"),
  locale,
  path: "/subscribe",
  image: img("cc-subscribe-cover", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.subscribe')"
      :title="$t('subscribe.title')"
      :text="$t('subscribe.subtitle')"
      :image="MEDIA.heroSubscribe"
      :primary-label="$t('nav.itineraries')"
      :primary-to="`/${locale}/itineraries`"
      :secondary-label="$t('nav.games')"
      :secondary-to="`/${locale}/games`"
    />

    <section class="container-page py-14">
      <div class="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <RevealSection>
          <SubscribeForm section="subscribe" />
        </RevealSection>

        <RevealSection :delay="80">
          <div class="space-y-6">
            <div class="glass p-6">
              <p class="text-base font-bold text-ice-900">{{ $t("subscribe.privacy") }}</p>
              <RouterLink :to="`/${locale}/privacy`" class="mt-2 inline-block text-sm font-semibold text-ice-500 underline underline-offset-4">
                {{ $t("footer.privacy") }}
              </RouterLink>
            </div>
            <div class="glass p-6">
              <h3 class="text-base font-bold text-ice-900">{{ $t("home.ctaTitle") }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-muted">{{ $t("home.ctaText") }}</p>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>

    <section class="bg-ice-50/70 py-14">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :title="$t('subscribe.faqTitle')" />
        </RevealSection>
        <RevealSection :delay="80" class="mt-6">
          <FaqAccordion :items="faqs" />
        </RevealSection>
      </div>
    </section>
  </div>
</template>
