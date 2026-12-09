<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">Read-only</h3>
      <UCalendar v-model="value" read-only label="Read-only" />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Disabled</h3>
      <UCalendar :model-value="value" disabled label="Disabled" />
    </section>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-6);
  min-width: 0;
}

.demo-item {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo-item__title {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
}
</style>
