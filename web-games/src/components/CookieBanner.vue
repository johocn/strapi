<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { usePageLocale } from "@/composables/useLocale";
import { CONSENT_COOKIE, readCookie, writeCookie } from "@/composables/useGeo";
import { trackClick } from "@/api/track";

const { t } = useI18n();
const locale = usePageLocale();
const visible = ref(false);

onMounted(() => {
  visible.value = !readCookie(CONSENT_COOKIE);
});

function decide(value: "1" | "0") {
  writeCookie(CONSENT_COOKIE, value, 180);
  visible.value = false;
  trackClick({ section: "cookie", action: value === "1" ? "accept" : "essential-only", locale });
}
</script>

<template>
  <div
    v-if="visible"
    class="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-3xl rounded-xl2 border border-ice-200 bg-white/95 p-5 shadow-glass backdrop-blur-xl"
    role="region"
    aria-label="cookie consent"
  >
    <p class="text-sm leading-relaxed text-ink">{{ t("cookie.message") }}</p>
    <div class="mt-4 flex flex-wrap items-center gap-3">
      <button class="btn-primary px-4 py-2" @click="decide('1')">{{ t("cookie.accept") }}</button>
      <button class="btn-ghost px-4 py-2" @click="decide('0')">{{ t("cookie.decline") }}</button>
      <RouterLink :to="`/${locale}/privacy`" class="text-sm text-ice-500 underline underline-offset-4">
        {{ t("footer.privacy") }}
      </RouterLink>
    </div>
  </div>
</template>
