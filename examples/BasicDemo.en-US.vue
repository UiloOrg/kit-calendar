<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date());
</script>

<template>
  <div class="demo">
    <UCalendar v-model="value" show-today today-label="Today" label="Date" />
    <code class="demo__value">{{ value ? value.toDateString() : '' }}</code>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--uilo-space-4);
}

.demo__value {
  color: var(--uilo-color-text-secondary);
  font-family: var(--uilo-font-mono);
  font-size: var(--uilo-font-size-12);
}
</style>
