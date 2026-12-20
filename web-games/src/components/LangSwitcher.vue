<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { Globe, Check } from "lucide-vue-next";
import { LOCALES, LOCALE_LABEL } from "@/content/types";
import type { Locale } from "@/content/types";
import { setLocale, useGeo } from "@/composables/useGeo";
import { usePageLocale } from "@/composables/useLocale";
import { trackClick } from "@/api/track";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const locale = usePageLocale();
const { country } = useGeo();
const open = ref(false);

const detected = computed(() => (country.value ? t("geo.detected", { country: country.value }) : t("geo.autoDetected")));

/** 切换语言：替换路径中的语言前缀，并写入 cookie（此后不再自动改写） */
function switchTo(next: Locale) {
  open.value = false;
  setLocale(next);
  const current = route.path;
  const rest = current.replace(new RegExp(`^/${locale}(?=/|$)`), "");
  const target = `/${next}${rest || ""}`;
  trackClick({ section: "header", action: "switch-language", label: next, locale: next });
  if (target !== current) router.push(target);
}
</script>

<template>
  <div class="relative">
    <button
      class="flex items-center gap-2 rounded-full border border-ice-200 bg-white/80 px-3 py-2 text-sm font-semibold text-ice-700 transition hover:border-aurora"
      :aria-label="t('geo.switchLang')"
      @click="open = !open"
    >
      <Globe class="h-4 w-4" />
      <span class="hidden sm:inline">{{ LOCALE_LABEL[locale] }}</span>
    </button>

    <div
      v-if="open"
      class="absolute right-0 top-12 w-52 overflow-hidden rounded-xl2 border border-ice-100 bg-white/95 shadow-glass backdrop-blur-xl"
    >
      <p class="px-3 py-2 text-[11px] font-medium text-muted">{{ detected }}</p>
      <button
        v-for="l in LOCALES"
        :key="l"
        class="flex w-full items-center justify-between px-3 py-2 text-sm text-ink transition hover:bg-ice-50"
        @click="switchTo(l)"
      >
        <span>{{ LOCALE_LABEL[l] }}</span>
        <Check v-if="l === locale" class="h-4 w-4 text-ice-500" />
      </button>
    </div>
  </div>
</template>
