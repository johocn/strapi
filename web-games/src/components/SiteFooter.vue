<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ArrowUpRight } from "lucide-vue-next";
import { usePageLocale } from "@/composables/useLocale";
import { eventInfo } from "@/content/games";

const { t } = useI18n();
const locale = usePageLocale();
</script>

<template>
  <footer class="mt-20 bg-ice-900 text-white/80">
    <div class="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <div>
        <p class="text-lg font-bold text-white">Changchun Games</p>
        <p class="mt-3 max-w-sm text-sm leading-relaxed text-white/70">{{ t("footer.about") }}</p>
        <p class="mt-4 text-xs text-white/50">{{ t("footer.scheduleNote") }}</p>
      </div>

      <div>
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-aurora">{{ t("footer.exploreTitle") }}</p>
        <ul class="space-y-2 text-sm">
          <li><RouterLink :to="`/${locale}/games`" class="hover:text-white">{{ t("nav.games") }}</RouterLink></li>
          <li><RouterLink :to="`/${locale}/venues`" class="hover:text-white">{{ t("nav.venues") }}</RouterLink></li>
          <li><RouterLink :to="`/${locale}/explore`" class="hover:text-white">{{ t("nav.explore") }}</RouterLink></li>
          <li><RouterLink :to="`/${locale}/stay`" class="hover:text-white">{{ t("nav.stay") }}</RouterLink></li>
          <li><RouterLink :to="`/${locale}/itineraries`" class="hover:text-white">{{ t("nav.itineraries") }}</RouterLink></li>
        </ul>
      </div>

      <div>
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-aurora">{{ t("footer.practicalTitle") }}</p>
        <ul class="space-y-2 text-sm">
          <li><RouterLink :to="`/${locale}/living`" class="hover:text-white">{{ t("nav.living") }}</RouterLink></li>
          <li><RouterLink :to="`/${locale}/practical`" class="hover:text-white">{{ t("nav.practical") }}</RouterLink></li>
          <li><RouterLink :to="`/${locale}/subscribe`" class="hover:text-white">{{ t("nav.subscribe") }}</RouterLink></li>
        </ul>
      </div>

      <div>
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-aurora">{{ t("footer.legalTitle") }}</p>
        <ul class="space-y-2 text-sm">
          <li><RouterLink :to="`/${locale}/privacy`" class="hover:text-white">{{ t("footer.privacy") }}</RouterLink></li>
          <li>
            <a
              :href="eventInfo.officialSiteUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 hover:text-white"
            >
              {{ t("footer.official") }}
              <ArrowUpRight class="h-3.5 w-3.5" />
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-white/10 py-5">
      <p class="container-page text-xs text-white/50">© 2027 Changchun Games Visitor Guide. {{ t("footer.rights") }}</p>
    </div>
  </footer>
</template>
