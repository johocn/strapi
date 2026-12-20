<script setup lang="ts">
import { onMounted, ref } from "vue";

const props = defineProps<{ value: number; label: string; suffix?: string }>();
// 预渲染 / 无 JS 时直接显示真实值；客户端挂载后再从 0 滚动到目标值。
const display = ref(props.value);

onMounted(() => {
  const duration = 1100;
  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    display.value = Math.round(props.value * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(tick);
  };
  display.value = 0;
  requestAnimationFrame(tick);
});
</script>

<template>
  <div class="glass px-5 py-6 text-center">
    <p class="tnum text-3xl font-bold text-ice-700 sm:text-4xl">
      {{ display.toLocaleString() }}<span v-if="props.suffix">{{ props.suffix }}</span>
    </p>
    <p class="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">{{ props.label }}</p>
  </div>
</template>
