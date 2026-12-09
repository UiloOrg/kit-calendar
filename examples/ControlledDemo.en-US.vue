<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar, type CalendarValue } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
const month = ref(new Date(2026, 5, 1));
const events = ref<string[]>([]);

const record = (entry: string): void => {
  events.value = [entry, ...events.value].slice(0, 4);
};

const onChange = (next: CalendarValue): void => {
  record(`change: ${Array.isArray(next) ? next.map(String).join(' ~ ') : String(next)}`);
};

const onPanelChange = (next: Date): void => {
  month.value = next;
  record(`panelChange: ${next.getFullYear()}-${next.getMonth() + 1}`);
};
</script>

<template>
  <div class="demo">
    <UCalendar
      v-model="value"
      :month="month"
      :first-day-of-week="1"
      label="Controlled month"
      @change="onChange"
      @panel-change="onPanelChange"
    />
    <ul class="demo__log">
      <li v-for="(item, index) in events" :key="index">{{ item }}</li>
    </ul>
    <p class="demo__hint">
      The parent updates the month from panelChange; both change and panelChange are logged.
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

.demo__log {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-1);
  margin: 0;
  padding: 0;
  color: var(--uilo-color-text-muted);
  font-family: var(--uilo-font-mono);
  font-size: var(--uilo-font-size-12);
  list-style: none;
}

.demo__hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
}
</style>
