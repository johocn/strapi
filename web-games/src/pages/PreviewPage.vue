<script setup lang="ts">
import HeroBanner from "@/components/HeroBanner.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import StatCounter from "@/components/StatCounter.vue";
import RevealSection from "@/components/RevealSection.vue";
import LeafletMap from "@/components/LeafletMap.vue";
import { MEDIA } from "@/content/media";

// 题写（示例）内容，仅用于预览视觉效果
const sampleCards = [
  { tag: "Aquatics", title: "Changchun Aquatics Center", text: "A 12,000-seat natatorium hosting swimming, diving and artistic swimming." },
  { tag: "Arena", title: "Indoor Arena", text: "Main court for basketball and volleyball, with warm-up halls nearby." },
  { tag: "Winter", title: "Rime Forest Park", text: "Open-air rime (雾凇) viewing trail — a signature Jilin winter scene." },
];
const chips = ["Events", "Venues", "Hotels", "Transport", "Food", "Culture"];
</script>

<template>
  <div>
    <HeroBanner
      kicker="Preview · 题写内容"
      title="Changchun Games — Visit Jilin"
      text="This is a test page with placeholder content to review the design system, components and typography before production copy is wired in."
      :image="MEDIA.heroHome"
      primary-label="The Games"
      primary-to="/en/games"
      secondary-label="Venues"
      secondary-to="/en/venues"
    />

    <!-- 排版 -->
    <section class="container-page py-16">
      <SectionHeading
        eyebrow="Typography"
        title="Headings, paragraphs and lead text"
        text="Body copy uses Noto Sans with comfortable measure and relaxed leading. Muted text sits on light surfaces at ≥4.5:1 contrast."
      />
      <RevealSection class="mt-8 max-w-2xl">
        <p class="text-base leading-relaxed text-ink">
          Changchun, the capital of Jilin Province, welcomes the world to a winter edition of the
          University Games. Beyond the competitions, visitors discover rime-covered forests, hot-spring
          towns and a deep athletic culture. This paragraph is placeholder copy (<em>题写内容</em>) to
          check how running text, <a href="/en/explore" class="text-ice-500 underline-offset-2 hover:underline">inline links</a>,
          and <strong>emphasis</strong> render in context.
        </p>
        <ul class="mt-4 list-disc space-y-1 pl-5 text-base text-ink">
          <li>Arrive via Changchun Longjia International Airport.</li>
          <li>Stay in clustered accommodation near each venue cluster.</li>
          <li>Plan a rest day for rime viewing and hot springs.</li>
        </ul>
      </RevealSection>
    </section>

    <!-- 统计 -->
    <section class="container-page pb-16">
      <SectionHeading eyebrow="Stats" title="Animated counters" align="center" />
      <div class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCounter :value="21" suffix="+" label="Sports" />
        <StatCounter :value="54" suffix="" label="Venues" />
        <StatCounter :value="320" suffix="k" label="Visitors" />
        <StatCounter :value="18" suffix="d" label="Duration" />
      </div>
    </section>

    <!-- 卡片 -->
    <section class="container-page pb-16">
      <SectionHeading eyebrow="Cards" title="Venue & attraction cards" />
      <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="c in sampleCards" :key="c.title" class="glass card-hover p-5">
          <span class="chip">{{ c.tag }}</span>
          <h3 class="mt-3 text-lg font-bold text-ice-900">{{ c.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ c.text }}</p>
        </article>
      </div>
    </section>

    <!-- 标签 + 按钮 -->
    <section class="container-page pb-16">
      <SectionHeading eyebrow="Elements" title="Chips & buttons" />
      <div class="mt-8 flex flex-wrap gap-2">
        <span v-for="ch in chips" :key="ch" class="chip">{{ ch }}</span>
      </div>
      <div class="mt-6 flex flex-wrap gap-3">
        <a href="/en/subscribe" class="btn-primary">Primary action</a>
        <a href="/en/explore" class="btn-ghost">Ghost button</a>
        <a href="/en/venues" class="btn-outline-dark">Outline (on dark)</a>
      </div>
    </section>

    <!-- 地图 -->
    <section class="container-page pb-16">
      <SectionHeading eyebrow="Map" title="Location with text fallback" />
      <div class="mt-8 max-w-2xl">
        <LeafletMap :lat="43.8171" :lng="125.3235" title="Changchun City Center" />
      </div>
    </section>

    <!-- 滚动渐显块 -->
    <section class="container-page pb-20">
      <RevealSection :delay="120">
        <div class="glass rounded-xl2 p-8 text-center">
          <p class="eyebrow">Reveal</p>
          <p class="mt-2 text-lg text-ice-900">This block fades up on scroll — and is fully visible without JS.</p>
        </div>
      </RevealSection>
    </section>
  </div>
</template>
