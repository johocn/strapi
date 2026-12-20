import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5178,
    allowedHosts: true,
  },
  build: {
    target: "es2020",
    cssCodeSplit: false,
  },
  // vite-ssg：4 语种 × 全站页面预渲染为静态 HTML
  ssgOptions: {
    script: "async",
    formatting: "minify",
    dirStyle: "nested",
    beastiesOptions: {
      preload: "swap",
      pruneSource: false,
    },
  },
});
