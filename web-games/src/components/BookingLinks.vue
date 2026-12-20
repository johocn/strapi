<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ExternalLink } from "lucide-vue-next";
import type { BookingLink } from "@/content/types";
import { trackClick } from "@/api/track";
import { usePageLocale } from "@/composables/useLocale";
import { useGeo } from "@/composables/useGeo";

const props = withDefaults(
  defineProps<{ links: BookingLink[]; label: string; section?: string; compact?: boolean }>(),
  { section: "booking", compact: false },
);
const { t } = useI18n();
const locale = usePageLocale();
const { country } = useGeo();

function onClick(link: BookingLink) {
  trackClick({ section: props.section, action: "booking-click", label: link.label, locale, country: country.value });
}
</script>

<template>
  <div v-if="links.length" class="flex flex-wrap gap-2">
    <a
      v-for="link in links"
      :key="link.url + link.label"
      :href="link.url"
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      :class="compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'"
      class="inline-flex items-center gap-1.5 rounded-full border border-ice-200 bg-white font-semibold text-ice-700 transition hover:border-aurora hover:text-ice-500"
      @click="onClick(link)"
    >
      {{ link.label || t("common.book") }}
      <ExternalLink class="h-3.5 w-3.5" />
    </a>
  </div>
</template>
