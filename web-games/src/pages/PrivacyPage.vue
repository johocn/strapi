<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ShieldCheck } from "lucide-vue-next";
import RevealSection from "@/components/RevealSection.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";

const { t } = useI18n();
const locale = usePageLocale();

useSeo({
  title: `${t("privacy.title")} — ${t("meta.siteName")}`,
  description: t("privacy.subtitle"),
  locale,
  path: "/privacy",
});

const blocks = [
  { title: () => t("privacy.cookiesTitle"), text: () => t("privacy.cookiesText") },
  { title: () => t("privacy.dataTitle"), text: () => t("privacy.dataText") },
  { title: () => t("privacy.rightsTitle"), text: () => t("privacy.rightsText") },
  { title: () => t("privacy.contactTitle"), text: () => t("privacy.contactText") },
];
</script>

<template>
  <div class="container-page py-16">
    <RevealSection>
      <span class="grid h-11 w-11 place-items-center rounded-xl bg-ice-50 text-ice-500"><ShieldCheck class="h-5 w-5" /></span>
      <h1 class="mt-4 text-3xl font-bold text-ice-900 sm:text-4xl">{{ $t("privacy.title") }}</h1>
      <p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{{ $t("privacy.subtitle") }}</p>
    </RevealSection>

    <div class="mt-10 grid gap-4 md:grid-cols-2">
      <RevealSection v-for="(block, index) in blocks" :key="index" :delay="index * 70">
        <div class="glass h-full p-6">
          <h2 class="text-lg font-bold text-ice-900">{{ block.title() }}</h2>
          <p class="mt-3 text-sm leading-relaxed text-muted">{{ block.text() }}</p>
        </div>
      </RevealSection>
    </div>

    <p class="mt-10 text-sm text-muted">
      <RouterLink :to="`/${locale}`" class="font-semibold text-ice-500 underline underline-offset-4">
        {{ $t("notFound.home") }}
      </RouterLink>
    </p>
  </div>
</template>
