<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
</script>

<template>
  <div class="gallery-demo">
    <UCalendar v-model="value" :show-week-numbers="false" label="Date" />
  </div>
</template>

<style scoped>
.gallery-demo {
  display: flex;
  flex-wrap: wrap;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: var(--uilo-space-1);
}

.gallery-demo :deep(.u-calendar) {
  gap: var(--uilo-space-1);
}

.gallery-demo :deep(.u-calendar__header) {
  gap: 0;
}

.gallery-demo :deep(.u-calendar__week:first-child) {
  display: none;
}

.gallery-demo :deep(.u-calendar__nav) {
  width: var(--uilo-size-14);
  height: var(--uilo-size-14);
}

.gallery-demo :deep(.u-calendar__title) {
  font-size: var(--uilo-font-size-12);
}

.gallery-demo :deep(.u-calendar__day) {
  min-height: var(--uilo-size-12);
  padding: 0;
  font-size: var(--uilo-font-size-12);
  line-height: var(--uilo-line-height-none);
}

.gallery-demo :deep(.u-calendar__week) {
  gap: var(--uilo-pixel-offset);
}
</style>
