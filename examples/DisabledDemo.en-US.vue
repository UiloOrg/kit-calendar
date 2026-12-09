<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
const min = new Date(2026, 0, 1);
const max = new Date(2026, 11, 31);
const disableWeekend = (date: Date): boolean => date.getDay() === 0 || date.getDay() === 6;
</script>

<template>
  <div class="demo">
    <UCalendar
      v-model="value"
      :min="min"
      :max="max"
      :disabled-date="disableWeekend"
      label="Weekdays"
    />
    <p class="demo__hint">
      Only weekdays in 2026 can be selected; other dates are disabled.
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
