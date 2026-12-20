import { ViteSSG } from "vite-ssg";
import { createPinia } from "pinia";
import App from "./App.vue";
import { routes } from "./router/routes";
import { i18n } from "./i18n";
import { LOCALES } from "./content/types";
import type { Locale } from "./content/types";
import "./styles/index.css";

export const createApp = ViteSSG(
  App,
  { routes, base: "/" },
  ({ app, router, isClient }) => {
    // head 由 vite-ssg 通过 @unhead/vue 注入，页面中直接使用 useHead
    app.use(createPinia());
    app.use(i18n);

    // 语言由路由前缀决定，构建期预渲染时同步 i18n 状态
    router.beforeEach((to) => {
      const lang = ((to.meta?.lang as string) || "en") as Locale;
      if (LOCALES.includes(lang) && i18n.global.locale.value !== lang) i18n.global.locale.value = lang;
      return true;
    });

    if (isClient) {
      import("./composables/useGeo").then(({ initGeo }) => initGeo());
      import("./api/track").then(({ identifySource }) => identifySource(i18n.global.locale.value as string));
    }
  },
);
