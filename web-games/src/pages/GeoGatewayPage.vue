<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { ArrowRight, Sparkles } from "lucide-vue-next";
import { detectLocale, setLocale } from "@/composables/useGeo";
import { LOCALES, LOCALE_LABEL } from "@/content/types";
import type { Locale } from "@/content/types";

/**
 * 根路径网关：nginx 已按国家码 302（有 geoip2/CF 时），
 * 这里负责静态托管 / 本地开发 / 无 geo 时的品牌化语言选择页。
 * 进入后短暂展示选择器，若已探测到语种则在数秒后自动跳转（保留 geo 首触体验）；
 * 用户手动点击即立即进入并写入语言 cookie。
 */
const router = useRouter();
const { t, locale } = useI18n();

const detected = ref<Locale>("en");
const autoDetected = ref(false);
const chosen = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

function enter(target: Locale) {
  chosen.value = true;
  if (timer) clearTimeout(timer);
  setLocale(target);
  router.push(`/${target}`);
}

onMounted(() => {
  detected.value = detectLocale();
  autoDetected.value = detected.value !== "en";
  // 让网关文案以探测语种呈现
  locale.value = detected.value;
  if (typeof document !== "undefined") document.documentElement.lang = detected.value;

  // 有探测信号时 2.4s 后自动进入；无信号（纯默认 en）则停留由用户选择
  if (autoDetected.value) {
    timer = setTimeout(() => {
      if (!chosen.value) enter(detected.value);
    }, 2400);
  }
});

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <div class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ice-900 via-ice-800 to-ice-900 px-4 py-16">
    <!-- 装饰光晕（aria-hidden） -->
    <div aria-hidden="true" class="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-aurora/30 blur-3xl"></div>
    <div aria-hidden="true" class="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-energy/20 blur-3xl"></div>

    <div class="relative w-full max-w-2xl text-center animate-fade-up">
      <!-- 品牌标 -->
      <div class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-ice-500 to-aurora text-white shadow-lift">
        <Sparkles class="h-7 w-7" />
      </div>
      <p class="eyebrow mt-5">{{ t("gateway.eyebrow") }}</p>
      <h1 class="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">{{ t("gateway.title") }}</h1>
      <p class="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">{{ t("gateway.subtitle") }}</p>

      <!-- 语言卡 -->
      <p class="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-aurora">{{ t("gateway.choose") }}</p>
      <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          v-for="l in LOCALES"
          :key="l"
          class="glass card-hover flex flex-col items-center justify-center gap-1 rounded-xl2 px-3 py-5 text-white"
          :aria-label="LOCALE_LABEL[l]"
          @click="enter(l)"
        >
          <span class="text-lg font-bold">{{ LOCALE_LABEL[l] }}</span>
          <span class="inline-flex items-center gap-1 text-xs text-white/70">
            {{ t("nav.enter") }}
            <ArrowRight class="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      <!-- 自动跳转提示 -->
      <p v-if="autoDetected && !chosen" class="mt-8 text-xs text-white/60">
        {{ t("gateway.detectedHint", { lang: LOCALE_LABEL[detected] }) }}
      </p>
    </div>
  </div>
</template>
