<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
const isMarked = (date: Date): boolean => date.getDate() % 5 === 0;
</script>

<template>
  <div class="demo">
    <UCalendar v-model="value" label="带标记的日期">
      <template #cell="{ date, dayNumber, inMonth }">
        <span class="demo__cell">
          {{ dayNumber }}
          <span v-if="inMonth && isMarked(date)" class="demo__dot" aria-hidden="true" />
        </span>
      </template>
    </UCalendar>
    <p class="demo__hint">通过 cell 插槽为每 5 天标记一个圆点，日期数字仍由插槽自行渲染。</p>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo__cell {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: var(--uilo-space-1);
}

.demo__dot {
  width: var(--uilo-size-4);
  height: var(--uilo-size-4);
  border-radius: var(--uilo-radius-full);
  background: var(--uilo-color-action-primary);
}

.demo__hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
}
</style>
