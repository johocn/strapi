<script setup lang="ts">
import { ArrowRight, CalendarDays } from "lucide-vue-next";
import CountdownTimer from "./CountdownTimer.vue";

defineProps<{
  kicker: string;
  title: string;
  text: string;
  image: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel: string;
  secondaryTo: string;
  countdownTarget?: string;
  countdownLabel?: string;
  compact?: boolean;
}>();
</script>

<template>
  <section class="relative overflow-hidden">
    <div class="absolute inset-0">
      <img :src="image" :alt="title" class="h-full w-full object-cover" loading="eager" />
      <div class="absolute inset-0 bg-gradient-to-r from-ice-900/85 via-ice-900/55 to-ice-900/15"></div>
    </div>

    <div class="relative">
      <div :class="compact ? 'py-16 sm:py-20' : 'py-24 sm:py-32'" class="container-page">
        <div class="grid items-end gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div class="animate-fade-up">
            <p class="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-aurora backdrop-blur">
              {{ kicker }}
            </p>
            <h1 class="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">{{ title }}</h1>
            <p class="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{{ text }}</p>

            <div class="mt-8 flex flex-wrap gap-3">
              <RouterLink :to="primaryTo" class="btn-primary">
                {{ primaryLabel }}
                <ArrowRight class="h-4 w-4" />
              </RouterLink>
              <RouterLink :to="secondaryTo" class="btn-outline-dark">
                <CalendarDays class="h-4 w-4" />
                {{ secondaryLabel }}
              </RouterLink>
            </div>
          </div>

          <div v-if="countdownTarget" class="animate-fade-up">
            <CountdownTimer :target="countdownTarget" :label="countdownLabel" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
