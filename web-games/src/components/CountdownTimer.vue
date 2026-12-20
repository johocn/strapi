<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useCountdown } from "@/composables/useCountdown";

const props = defineProps<{ target: string; label?: string }>();
const { t } = useI18n();
const { remaining } = useCountdown(props.target);

const blocks = computed(() => [
  { value: remaining.value.days, label: t("countdown.days") },
  { value: remaining.value.hours, label: t("countdown.hours") },
  { value: remaining.value.minutes, label: t("countdown.minutes") },
  { value: remaining.value.seconds, label: t("countdown.seconds") },
]);

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
</script>

<template>
  <div class="glass-dark px-4 py-4 sm:px-6">
    <p v-if="props.label" class="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-aurora">{{ props.label }}</p>
    <div class="grid grid-cols-4 gap-2 sm:gap-3">
      <div v-for="b in blocks" :key="b.label" class="rounded-xl bg-white/10 px-2 py-3 text-center">
        <p class="tnum text-2xl font-bold text-white sm:text-3xl">{{ pad(b.value) }}</p>
        <p class="mt-1 text-[11px] uppercase tracking-wide text-white/70">{{ b.label }}</p>
      </div>
    </div>
  </div>
</template>
