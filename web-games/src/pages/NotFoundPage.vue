<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Compass } from "lucide-vue-next";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";

const { t } = useI18n();
const locale = usePageLocale();

useSeo({
  title: `${t("notFound.title")} — ${t("meta.siteName")}`,
  description: t("notFound.text"),
  locale,
  path: "/404",
});
</script>

<template>
  <div class="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
    <span class="grid h-14 w-14 place-items-center rounded-2xl bg-ice-50 text-ice-500"><Compass class="h-6 w-6" /></span>
    <h1 class="mt-6 text-3xl font-bold text-ice-900">{{ $t("notFound.title") }}</h1>
    <p class="mt-3 max-w-md text-sm leading-relaxed text-muted">{{ $t("notFound.text") }}</p>
    <RouterLink :to="`/${locale}`" class="btn-primary mt-8">{{ $t("notFound.home") }}</RouterLink>
  </div>
</template>
