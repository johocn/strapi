<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import CultureCard from "@/components/CultureCard.vue";
import CountryTips from "@/components/CountryTips.vue";
import GalleryStrip from "@/components/GalleryStrip.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { img } from "@/content/types";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));

const gallery = computed(() =>
  content.value.cultureGuides.flatMap((g) => g.gallery).slice(0, 6),
);

useSeo({
  title: `${t("living.title")} — ${t("meta.siteName")}`,
  description: t("living.subtitle"),
  locale,
  path: "/living",
  image: img("cc-living-cover", 1200, 630),
});
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="$t('nav.living')"
      :title="$t('living.title')"
      :text="$t('living.subtitle')"
      :image="MEDIA.heroLiving"
      :primary-label="$t('nav.practical')"
      :primary-to="`/${locale}/practical`"
      :secondary-label="$t('nav.explore')"
      :secondary-to="`/${locale}/explore`"
    />

    <!-- 按国家差异化提示（geo 注入） -->
    <section class="container-page py-12">
      <RevealSection>
        <CountryTips />
      </RevealSection>
    </section>

    <!-- 六大主题 -->
    <section class="container-page pb-14">
      <RevealSection>
        <SectionHeading :title="$t('living.topicsTitle')" :text="$t('living.subtitle')" />
      </RevealSection>
      <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RevealSection v-for="(guide, index) in content.cultureGuides" :key="guide.slug" :delay="index * 70">
          <CultureCard :guide="guide" />
        </RevealSection>
      </div>
    </section>

    <!-- 街拍图廊 -->
    <section class="bg-ice-50/70 py-14">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :title="$t('living.galleryTitle')" />
        </RevealSection>
        <RevealSection :delay="80" class="mt-8">
          <GalleryStrip :images="gallery" :title="$t('living.galleryTitle')" />
        </RevealSection>
      </div>
    </section>
  </div>
</template>
