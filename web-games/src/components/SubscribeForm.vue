<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { CheckCircle2, Loader2, Send } from "lucide-vue-next";
import { submitLead } from "@/api/lead";
import { usePageLocale } from "@/composables/useLocale";
import { useGeo } from "@/composables/useGeo";

const props = withDefaults(defineProps<{ compact?: boolean; section?: string }>(), { compact: false, section: "subscribe" });
const { t } = useI18n();
const locale = usePageLocale();
const { country } = useGeo();

const email = ref("");
const note = ref("");
const travelTime = ref("");
const interests = ref<string[]>([]);
const status = ref<"idle" | "sending" | "ok" | "error">("idle");

const interestOptions = computed(() => [
  { value: "games", label: t("subscribe.interestsOptions.games") },
  { value: "snow", label: t("subscribe.interestsOptions.snow") },
  { value: "culture", label: t("subscribe.interestsOptions.culture") },
  { value: "food", label: t("subscribe.interestsOptions.food") },
]);

const travelOptions = computed(() => [
  { value: "soon", label: t("subscribe.travelOptions.soon") },
  { value: "half", label: t("subscribe.travelOptions.half") },
  { value: "year", label: t("subscribe.travelOptions.year") },
  { value: "flexible", label: t("subscribe.travelOptions.flexible") },
]);

const valid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value));

function toggle(value: string) {
  interests.value = interests.value.includes(value)
    ? interests.value.filter((v) => v !== value)
    : [...interests.value, value];
}

async function onSubmit() {
  if (!valid.value || status.value === "sending") return;
  status.value = "sending";
  const result = await submitLead({
    email: email.value,
    interests: interests.value,
    travelTime: travelTime.value,
    note: note.value,
    locale,
    country: country.value,
  });
  status.value = result.ok ? "ok" : "error";
}
</script>

<template>
  <form :class="props.compact ? 'glass p-5' : 'glass p-7'" @submit.prevent="onSubmit">
    <div class="grid gap-4 md:grid-cols-2">
      <label class="block md:col-span-2">
        <span class="mb-1.5 block text-sm font-semibold text-ice-900">{{ t("subscribe.email") }}</span>
        <input v-model="email" type="email" required class="field" :placeholder="t('subscribe.email')" />
      </label>

      <div class="md:col-span-2">
        <span class="mb-1.5 block text-sm font-semibold text-ice-900">{{ t("subscribe.interests") }}</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="opt in interestOptions"
            :key="opt.value"
            type="button"
            :class="interests.includes(opt.value) ? 'chip-active' : ''"
            class="chip"
            @click="toggle(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <label class="block">
        <span class="mb-1.5 block text-sm font-semibold text-ice-900">{{ t("subscribe.travelTime") }}</span>
        <select v-model="travelTime" class="field">
          <option value="" disabled>{{ t("subscribe.travelTime") }}</option>
          <option v-for="opt in travelOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </label>

      <label class="block">
        <span class="mb-1.5 block text-sm font-semibold text-ice-900">{{ t("subscribe.note") }}</span>
        <input v-model="note" type="text" class="field" :placeholder="t('subscribe.note')" />
      </label>
    </div>

    <div class="mt-6 flex flex-wrap items-center gap-4">
      <button type="submit" class="btn-primary" :disabled="!valid || status === 'sending'">
        <Loader2 v-if="status === 'sending'" class="h-4 w-4 animate-spin" />
        <Send v-else class="h-4 w-4" />
        {{ status === "sending" ? t("subscribe.sending") : t("subscribe.submit") }}
      </button>
      <p class="text-xs text-muted">{{ t("subscribe.privacy") }}</p>
    </div>

    <p v-if="status === 'ok'" class="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ok">
      <CheckCircle2 class="h-4 w-4" />{{ t("subscribe.success") }}
    </p>
    <p v-if="status === 'error'" class="mt-4 text-sm font-semibold text-warn">{{ t("subscribe.error") }}</p>
  </form>
</template>
