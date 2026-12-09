<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const range = ref<[Date, Date | null]>([new Date(2026, 5, 10), null]);
</script>

<template>
  <div class="demo">
    <UCalendar
      v-model="range"
      mode="range"
      show-week-numbers
      show-today
      today-label="Today"
      :first-day-of-week="0"
      label="Date range"
    />
    <p class="demo__hint">
      Hover a day to preview the range; the week starts on Sunday and ISO week numbers are shown.
    </p>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo__hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
}
</style>
