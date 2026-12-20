<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import "leaflet/dist/leaflet.css";

const props = withDefaults(defineProps<{ lat: number; lng: number; title: string; zoom?: number }>(), { zoom: 13 });
const el = ref<HTMLDivElement | null>(null);
let map: any = null;

/** 高德地图网页版外链（中国可达，作 OSM 瓦片被墙时的兜底入口） */
const amapUrl = computed(
  () =>
    `https://uri.amap.com/marker?position=${props.lng},${props.lat}&name=${encodeURIComponent(
      props.title,
    )}&src=visit&coordinate=gaode&callnative=0`,
);

/** 仅在客户端动态加载 Leaflet，避免 SSR 阶段触碰 window */
onMounted(async () => {
  if (!el.value) return;
  const L = await import("leaflet");
  map = L.map(el.value, { scrollWheelZoom: false }).setView([props.lat, props.lng], props.zoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  }).addTo(map);
  L.marker([props.lat, props.lng]).addTo(map).bindPopup(props.title).openPopup();
});

onBeforeUnmount(() => {
  if (map) {
    map.remove();
    map = null;
  }
});
</script>

<template>
  <div class="overflow-hidden rounded-xl2 border border-ice-200">
    <div ref="el" class="h-[260px] w-full sm:h-[320px]"></div>
    <!-- 文本兜底：无 JS / OSM 瓦片不可达时仍可获取位置信息 -->
    <p class="flex flex-wrap items-center gap-x-2 gap-y-1 bg-ice-50 px-4 py-3 text-sm text-ink">
      <span class="font-semibold">{{ title }}</span>
      <span class="text-muted">· {{ lat.toFixed(4) }}, {{ lng.toFixed(4) }}</span>
      <a :href="amapUrl" target="_blank" rel="noopener" class="font-medium text-ice-500 underline-offset-2 hover:underline">
        View on map →
      </a>
    </p>
  </div>
</template>
