<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import SiteHeader from "@/components/SiteHeader.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import CookieBanner from "@/components/CookieBanner.vue";
import { initGeo } from "@/composables/useGeo";

const route = useRoute();
// bare 路由（如根路径语言网关）为独立首屏，隐藏全局导航/页脚/ cookie 条
const bare = computed(() => (route.meta as any)?.bare === true);

onMounted(() => initGeo());
</script>

<template>
  <div class="flex min-h-screen flex-col bg-canvas">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ice-700 focus:shadow-lift">Skip to main content</a>
    <SiteHeader v-if="!bare" />
    <main id="main" class="flex-1" :class="bare ? '' : 'pt-[68px]'">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <SiteFooter v-if="!bare" />
    <CookieBanner v-if="!bare" />
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 220ms ease, transform 220ms ease;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
