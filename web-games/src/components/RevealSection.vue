<script setup lang="ts">
import { onMounted, ref } from "vue";

/**
 * 滚动渐显容器。
 * 初始隐藏由 CSS `.js .reveal` 门控：仅客户端有 JS 时隐藏，无 JS 的预渲染页/爬虫默认可见。
 * 客户端进入视口后加 `is-visible` 揭示；不支持 IntersectionObserver 时直接揭示。
 */
const props = withDefaults(defineProps<{ delay?: number; as?: string }>(), { delay: 0, as: "div" });
const el = ref<HTMLElement | null>(null);
const shown = ref(false);

onMounted(() => {
  if (typeof IntersectionObserver === "undefined") {
    shown.value = true;
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          shown.value = true;
          observer.disconnect();
        }
      });
    },
    { threshold: 0.12 },
  );
  if (el.value) observer.observe(el.value);
});
</script>

<template>
  <component
    :is="props.as"
    ref="el"
    :style="{ transitionDelay: `${props.delay}ms` }"
    :class="['reveal', { 'is-visible': shown }]"
  >
    <slot />
  </component>
</template>
