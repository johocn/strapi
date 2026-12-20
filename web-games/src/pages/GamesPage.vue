<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { ArrowRight, ExternalLink, Info, MountainSnow, Ticket, Train, Users } from "lucide-vue-next";
import HeroBanner from "@/components/HeroBanner.vue";
import RevealSection from "@/components/RevealSection.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import VenueCard from "@/components/VenueCard.vue";
import { usePageLocale } from "@/composables/useLocale";
import { useSeo } from "@/composables/useSeo";
import { loadContent } from "@/api/content";
import { MEDIA } from "@/content/media";

const { t } = useI18n();
const locale = usePageLocale();
const content = computed(() => loadContent(locale));
const event = computed(() => content.value.eventInfo);

useSeo({
  title: `${event.value.editionName} — ${event.value.hostCity}`,
  description: event.value.summary,
  locale,
  path: "/games",
  image: MEDIA.heroGames,
});

const paragraphs = computed(() => event.value.body.split("\n\n").filter(Boolean));

/** 转化段：把赛事流量导向吉林旅游 */
const reasons = computed(() => [
  { icon: MountainSnow, title: t("games.why.reasons.mountain.title"), text: t("games.why.reasons.mountain.text") },
  { icon: Train, title: t("games.why.reasons.lake.title"), text: t("games.why.reasons.lake.text") },
  { icon: Users, title: t("games.why.reasons.film.title"), text: t("games.why.reasons.film.text") },
]);
</script>

<template>
  <div>
    <HeroBanner
      compact
      :kicker="event.hostCity"
      :title="event.editionName"
      :text="event.motto"
      :image="MEDIA.heroGames"
      :primary-label="$t('home.ctaPrimary')"
      :primary-to="`/${locale}/subscribe`"
      :secondary-label="$t('nav.explore')"
      :secondary-to="`/${locale}/explore`"
      :countdown-target="event.countdownTarget"
      :countdown-label="$t('home.countdownLabel')"
    />

    <!-- 赛事概览 -->
    <section class="container-page py-14">
      <RevealSection>
        <div class="glass p-7 sm:p-10">
          <div class="flex flex-wrap items-center gap-3 text-sm font-semibold text-ice-700">
            <span class="chip cursor-default">{{ event.startDate }} — {{ event.endDate }}</span>
            <span class="chip cursor-default">{{ event.hostCity }}</span>
            <span class="chip cursor-default">{{ event.motto }}</span>
          </div>
          <h2 class="mt-5 text-2xl font-bold leading-snug text-ice-900">{{ event.summary }}</h2>
          <div class="mt-5 grid gap-4 text-sm leading-relaxed text-muted md:grid-cols-2">
            <p v-for="(p, index) in paragraphs" :key="index">{{ p }}</p>
          </div>
        </div>
      </RevealSection>
    </section>

    <!-- 为什么顺带游吉林（转化段） -->
    <section class="bg-ice-50/70 py-14">
      <div class="container-page">
        <RevealSection>
          <SectionHeading :eyebrow="$t('games.why.eyebrow')" :title="$t('games.why.title')" :text="$t('games.why.text')" />
        </RevealSection>
        <div class="mt-8 grid gap-4 md:grid-cols-3">
          <RevealSection v-for="(reason, index) in reasons" :key="index" :delay="index * 80">
            <div class="glass h-full p-6">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-ice-50 text-ice-500">
                <component :is="reason.icon" class="h-5 w-5" />
              </span>
              <h3 class="mt-4 text-base font-bold text-ice-900">{{ reason.title }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-muted">{{ reason.text }}</p>
            </div>
          </RevealSection>
        </div>

        <RevealSection :delay="120" class="mt-8">
          <div class="flex flex-wrap items-center gap-3">
            <RouterLink :to="`/${locale}/itineraries`" class="btn-primary">
              {{ $t("nav.itineraries") }}
              <ArrowRight class="h-4 w-4" />
            </RouterLink>
            <RouterLink :to="`/${locale}/guides`" class="btn-ghost">{{ $t("nav.guides") }}</RouterLink>
          </div>
        </RevealSection>
      </div>
    </section>

    <!-- 票务与观赛 -->
    <section class="container-page py-14">
      <div class="grid gap-6 lg:grid-cols-2">
        <RevealSection>
          <div class="glass h-full p-7">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-ice-50 text-ice-500"><Ticket class="h-5 w-5" /></span>
            <h3 class="mt-4 text-xl font-bold text-ice-900">{{ $t("games.ticketTitle") }}</h3>
            <p class="mt-3 text-sm leading-relaxed text-muted">{{ event.ticketNotes }}</p>
          </div>
        </RevealSection>
        <RevealSection :delay="80">
          <div class="glass h-full p-7">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-ice-50 text-ice-500"><Users class="h-5 w-5" /></span>
            <h3 class="mt-4 text-xl font-bold text-ice-900">{{ $t("games.spectatorTitle") }}</h3>
            <p class="mt-3 text-sm leading-relaxed text-muted">{{ event.spectatorNotes }}</p>
          </div>
        </RevealSection>
      </div>

      <RevealSection class="mt-6">
        <div class="flex flex-wrap items-start gap-4 rounded-xl2 border border-gold/40 bg-gold/10 p-5">
          <Info class="mt-0.5 h-5 w-5 shrink-0 text-gold" />
          <div class="flex-1">
            <p class="text-sm font-bold text-ice-900">{{ $t("games.disclaimerTitle") }}</p>
            <p class="mt-1 text-sm leading-relaxed text-muted">{{ event.disclaimer }}</p>
          </div>
          <a
            :href="event.officialSiteUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-sm font-semibold text-ice-500 underline underline-offset-4"
          >
            {{ $t("footer.official") }}
            <ExternalLink class="h-3.5 w-3.5" />
          </a>
        </div>
      </RevealSection>
    </section>

    <!-- 场馆 = 住宿/游玩选址锚点 -->
    <section class="container-page pb-16">
      <RevealSection>
        <SectionHeading :title="$t('games.venuesTitle')" :text="$t('venues.anchorText')" />
      </RevealSection>
      <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RevealSection v-for="(venue, index) in content.venues" :key="venue.slug" :delay="index * 60">
          <VenueCard :venue="venue" :to="`/${locale}/venues/${venue.slug}`" />
        </RevealSection>
      </div>
    </section>
  </div>
</template>
