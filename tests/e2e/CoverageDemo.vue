<script setup lang="ts">
import { computed, ref } from 'vue';

import { UCalendar, type CalendarExpose, type CalendarModelValue } from '@uilo/kit-calendar';

const mainRef = ref<CalendarExpose | null>(null);
const mainValue = ref<CalendarModelValue>('2026-06-17');
const rootOutput = ref('');
const previewRange = ref<[Date, Date | null]>([new Date(2026, 5, 15), null]);
const fullRange = ref<[Date, Date]>([new Date(2026, 5, 10), new Date(2026, 5, 20)]);
const selectRange = ref<[Date, Date | null]>([new Date(2026, 5, 15), null]);

const formatDay = (date: Date | string | null): string => {
  if (date instanceof Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`;
  }
  return date ?? 'none';
};

const selectRangeText = computed(() => {
  const [start, end] = selectRange.value;
  return `${formatDay(start)}~${formatDay(end)}`;
});

const focusMain = (): void => {
  mainRef.value?.focus();
};

const readRoot = (): void => {
  rootOutput.value = mainRef.value?.root ? 'ok' : 'missing';
};

const selectMain = (): void => {
  mainRef.value?.selectDate('2026-06-20');
};
</script>

<template>
  <div id="coverage-calendar">
    <section id="cal-main-section">
      <UCalendar id="cal-main" ref="mainRef" v-model="mainValue" label="主日历" />
      <button id="cal-focus" type="button" @click="focusMain">聚焦</button>
      <button id="cal-root" type="button" @click="readRoot">读取根元素</button>
      <button id="cal-select" type="button" @click="selectMain">选中日期</button>
      <span id="cal-root-output">{{ rootOutput }}</span>
    </section>

    <section id="cal-range-preview-section">
      <UCalendar id="cal-range-preview" v-model="previewRange" mode="range" label="范围预览" />
    </section>

    <section id="cal-range-full-section">
      <UCalendar id="cal-range-full" v-model="fullRange" mode="range" label="完整范围" />
    </section>

    <section id="cal-range-select-section">
      <UCalendar id="cal-range-select" v-model="selectRange" mode="range" label="范围选择" />
      <span id="cal-range-select-output">{{ selectRangeText }}</span>
    </section>

    <section id="cal-parse-section">
      <UCalendar id="cal-whitespace" model-value="   " label="空白值" />
      <UCalendar id="cal-iso" model-value="2026-06-15T08:30:00" label="ISO 值" />
    </section>
  </div>
</template>
