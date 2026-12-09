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
      today-label="今天"
      :first-day-of-week="0"
      label="日期范围"
    />
    <p class="demo__hint">悬停日期可预览区间；周起始日设为周日并显示 ISO 周序号。</p>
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
