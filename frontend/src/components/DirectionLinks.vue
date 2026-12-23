<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { content } from '../stores/content'
import { directions, findDirection } from '../data/directions'

const props = defineProps<{ current?: string }>()
const { t } = useI18n()
const links = computed(() => (content.ready ? content.directions : directions)
  .filter(d => d.slug !== props.current)
  .map(d => ({ slug: d.slug, title: t(`directions.${findDirection(d.slug)?.contentKey}.title`) })))
</script>

<template>
  <nav v-if="links.length" class="direction-links" :aria-label="t('directions.shared.label')">
    <h2>{{ t('directions.shared.label') }}</h2>
    <div>
      <LocaleLink v-for="link in links" :key="link.slug" :to="`/directions/${link.slug}`" class="text-link">{{ link.title }} <ArrowIcon /></LocaleLink>
    </div>
  </nav>
</template>

<style scoped>
.direction-links { margin-block: 48px; padding-top: 40px; border-top: 1px solid var(--line); }
.direction-links h2 { font-size: 32px; }
.direction-links > div { display: flex; flex-wrap: wrap; gap: 24px; margin-top: 24px; }
.direction-links a { max-width: 100%; }
.direction-links svg { flex-shrink: 0; }
</style>
