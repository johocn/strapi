<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Menu, X, Sparkles } from "lucide-vue-next";
import LangSwitcher from "./LangSwitcher.vue";
import { usePageLocale } from "@/composables/useLocale";

const { t } = useI18n();
const locale = usePageLocale();
const open = ref(false);

const links = computed(() => [
  { to: `/${locale}/games`, label: t("nav.games") },
  { to: `/${locale}/venues`, label: t("nav.venues") },
  { to: `/${locale}/living`, label: t("nav.living") },
  { to: `/${locale}/explore`, label: t("nav.explore") },
  { to: `/${locale}/stay`, label: t("nav.stay") },
  { to: `/${locale}/itineraries`, label: t("nav.itineraries") },
]);
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
    <div class="container-page flex h-[68px] items-center justify-between gap-4">
      <RouterLink :to="`/${locale}`" class="flex items-center gap-3" @click="open = false">
        <span
          class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-ice-500 to-aurora text-white shadow-lift"
        >
          <Sparkles class="h-5 w-5" />
        </span>
        <span class="hidden flex-col leading-tight sm:flex">
          <span class="text-sm font-bold text-ice-900">Changchun Games</span>
          <span class="text-[11px] font-medium text-muted">Visit Jilin</span>
        </span>
      </RouterLink>

      <nav class="hidden items-center gap-1 lg:flex">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-full px-3 py-2 text-sm font-medium text-ice-700 transition hover:bg-ice-50 hover:text-ice-500"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <LangSwitcher />
        <RouterLink :to="`/${locale}/subscribe`" class="btn-primary hidden px-4 py-2 sm:inline-flex">
          {{ t("home.ctaPrimary") }}
        </RouterLink>
        <button
          class="grid h-10 w-10 place-items-center rounded-xl border border-ice-200 text-ice-700 transition hover:border-aurora lg:hidden"
          :aria-label="t('nav.menu')"
          @click="open = !open"
        >
          <Menu v-if="!open" class="h-5 w-5" />
          <X v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <div v-if="open" class="border-t border-ice-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <div class="container-page flex flex-col gap-1">
        <RouterLink
          v-for="link in links"
          :key="`m-${link.to}`"
          :to="link.to"
          class="rounded-lg px-3 py-2 text-sm font-medium text-ice-700 hover:bg-ice-50"
          @click="open = false"
        >
          {{ link.label }}
        </RouterLink>
        <RouterLink :to="`/${locale}/subscribe`" class="btn-primary mt-2" @click="open = false">
          {{ t("home.ctaPrimary") }}
        </RouterLink>
      </div>
    </div>
  </header>
</template>
