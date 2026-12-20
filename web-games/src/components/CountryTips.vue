<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Compass, CreditCard, Info, ShieldCheck, Sun, Wifi } from "lucide-vue-next";
import { pick } from "@/content/types";
import { profileFor } from "@/content/geo";
import { useGeo } from "@/composables/useGeo";
import { usePageLocale } from "@/composables/useLocale";

const { t } = useI18n();
const locale = usePageLocale();
const { country } = useGeo();

const profile = computed(() => profileFor(country.value));

const heading = computed(() =>
  country.value && country.value !== "UNKNOWN"
    ? t("living.countryTitle", { country: profile.value.countryName })
    : t("living.countryFallback"),
);

const rows = computed(() => [
  { icon: Info, label: t("practical.visa"), text: pick(profile.value.visaNotes, locale) },
  { icon: CreditCard, label: t("practical.payment"), text: pick(profile.value.paymentNotes, locale) },
  { icon: Wifi, label: t("practical.network"), text: pick(profile.value.networkNotes, locale) },
  { icon: Sun, label: t("practical.climate"), text: pick(profile.value.climateNotes, locale) },
  { icon: Compass, label: t("practical.currency"), text: pick(profile.value.currencyNotes, locale) },
]);
</script>

<template>
  <div class="glass-dark p-6">
    <p class="eyebrow">{{ t("geo.autoDetected" ) }}</p>
    <h3 class="mt-2 text-xl font-bold text-white">{{ heading }}</h3>

    <div class="mt-5 grid gap-4 md:grid-cols-2">
      <div v-for="row in rows" :key="row.label" class="flex gap-3 rounded-xl bg-white/5 p-4">
        <component :is="row.icon" class="mt-0.5 h-4 w-4 shrink-0 text-aurora" />
        <div>
          <p class="text-sm font-semibold text-white">{{ row.label }}</p>
          <p class="mt-1 text-sm leading-relaxed text-white/75">{{ row.text }}</p>
        </div>
      </div>
    </div>

    <div class="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-xs text-white/80">
      <ShieldCheck class="h-4 w-4 text-aurora" />
      <span>{{ t("practical.police") }} {{ profile.emergency.police }}</span>
      <span>{{ t("practical.ambulance") }} {{ profile.emergency.ambulance }}</span>
      <span>{{ t("practical.fire") }} {{ profile.emergency.fire }}</span>
    </div>
  </div>
</template>
