<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Compass, CreditCard, ShieldCheck, Snowflake, Wifi, Info } from "lucide-vue-next";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import CountryTips from "@/components/CountryTips.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { pick } from "@/content/types";
import { profileFor } from "@/content/geo";
import { useGeo } from "@/composables/useGeo";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const { country } = useGeo();
const profile = computed(() => profileFor(country.value));

const rows = computed(() => [
  { icon: Info, label: t("practical.visa"), text: pick(profile.value.visaNotes, locale) },
  { icon: CreditCard, label: t("practical.payment"), text: pick(profile.value.paymentNotes, locale) },
  { icon: Wifi, label: t("practical.network"), text: pick(profile.value.networkNotes, locale) },
  { icon: Snowflake, label: t("practical.climate"), text: pick(profile.value.climateNotes, locale) },
  { icon: Compass, label: t("practical.currency"), text: pick(profile.value.currencyNotes, locale) },
]);

useSeo({
  title: `${t("practical.title")} — ${t("meta.siteName")}`,
  description: t("practical.subtitle"),
  locale,
  path: "/practical",
  image: img("cc-practical-cover", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.practical')"
      :title="$t('practical.title')"
      :text="$t('practical.subtitle')"
      :image="MEDIA.heroPractical"
      :primary-label="$t('nav.subscribe')"
      :primary-to="`/${locale}/subscribe`"
      :secondary-label="$t('nav.living')"
      :secondary-to="`/${locale}/living`"
    />

    <section class="container-page py-12">
      <RevealSection>
        <SectionHeading :title="$t('practical.subtitle')" />
      </RevealSection>

      <div class="mt-8 grid gap-4 md:grid-cols-2">
        <RevealSection v-for="(row, index) in rows" :key="row.label" :delay="index * 70">
          <div class="glass flex h-full gap-4 p-6">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ice-50 text-ice-500">
              <component :is="row.icon" class="h-5 w-5" />
            </span>
            <div>
              <p class="text-base font-bold text-ice-900">{{ row.label }}</p>
              <p class="mt-2 text-sm leading-relaxed text-muted">{{ row.text }}</p>
            </div>
          </div>
        </RevealSection>
      </div>

      <RevealSection class="mt-8">
        <div class="glass p-6">
          <p class="inline-flex items-center gap-2 text-base font-bold text-ice-900">
            <ShieldCheck class="h-5 w-5 text-aurora" />{{ $t("practical.emergency") }}
          </p>
          <div class="mt-3 flex flex-wrap gap-3 text-sm text-ice-700">
            <span class="chip cursor-default">{{ $t("practical.police") }} {{ profile.emergency.police }}</span>
            <span class="chip cursor-default">{{ $t("practical.ambulance") }} {{ profile.emergency.ambulance }}</span>
            <span class="chip cursor-default">{{ $t("practical.fire") }} {{ profile.emergency.fire }}</span>
          </div>
        </div>
      </RevealSection>

      <RevealSection class="mt-8">
        <CountryTips />
      </RevealSection>
    </section>
  </div>
</template>
