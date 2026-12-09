<script lang="ts">
/**
 * 日历选择模式。
 * @en Calendar selection mode.
 */
export type CalendarMode = 'single' | 'range';

/**
 * 日历双向绑定值：单值为日期，范围值为 `[start, end]`。
 * @en Calendar bound value: a date for single mode, `[start, end]` for range mode.
 */
export type CalendarModelValue =
  Date | string | null | [Date | string | null, Date | string | null];

/**
 * 日历事件值；范围模式输出 `[start, end]`。
 * @en Calendar event value; range mode emits `[start, end]`.
 */
export type CalendarValue = Date | [Date, Date | null] | null;

/** 日历面板属性。 */
export interface Props {
  /**
   * 双向绑定值；范围模式为 `[start, end]`。
   * @default null
   */
  modelValue?: CalendarModelValue;
  /**
   * 选择模式。
   * @default 'single'
   */
  mode?: CalendarMode;
  /**
   * 受控展示月份；传入时由父级响应 `panelChange` 更新。
   * @default undefined
   */
  month?: Date | string | null;
  /**
   * 可选最早日期。
   * @default undefined
   */
  min?: Date | string | null;
  /**
   * 可选最晚日期。
   * @default undefined
   */
  max?: Date | string | null;
  /**
   * 自定义禁用规则。
   * @default undefined
   */
  disabledDate?: (date: Date) => boolean;
  /**
   * 周起始日，0 为周日、1 为周一，依次到 6 为周六。
   * @en Week start day: 0 for Sunday through 6 for Saturday.
   * @default 1
   * @defaultEn Monday
   */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * 是否显示 ISO 周序号。
   * @default false
   */
  showWeekNumbers?: boolean;
  /**
   * 是否显示“回到今天”按钮。
   * @default false
   */
  showToday?: boolean;
  /**
   * 今天按钮的可访问名称与文案；为空时只显示图标。
   * @default ''
   */
  todayLabel?: string;
  /**
   * 是否禁用整个面板。
   * @default false
   */
  disabled?: boolean;
  /**
   * 只读，可聚焦但不可改值。
   * @default false
   */
  readOnly?: boolean;
  /**
   * 可访问名称。
   * @default ''
   */
  label?: string;
  /**
   * 直接指定可访问名称。
   * @default ''
   */
  ariaLabel?: string;
  /**
   * 关联可见标签的 id。
   * @default ''
   */
  ariaLabelledby?: string;
  /**
   * 关联提示文本的 id。
   * @default ''
   */
  ariaDescribedby?: string;
}

/** 日历面板事件。 */
export interface Emits {
  /** 绑定值变化。 */
  'update:modelValue': [value: CalendarValue];
  /** 值确认变化。 */
  change: [value: CalendarValue];
  /** 展示月份变化。 */
  panelChange: [month: Date];
}

/**
 * 日期格插槽作用域。
 * @en Date cell slot scope.
 */
export interface CalendarCellSlotProps {
  /**
   * 该格日期。
   * @en Date of the cell.
   */
  date: Date;
  /**
   * 日期数字。
   * @en Day number.
   */
  dayNumber: number;
  /**
   * 是否属于当前展示月份。
   * @en Whether the date belongs to the displayed month.
   */
  inMonth: boolean;
  /**
   * 是否为选中日期。
   * @en Whether the date is selected.
   */
  selected: boolean;
  /**
   * 是否禁用。
   * @en Whether the date is disabled.
   */
  disabled: boolean;
  /**
   * 是否为今天。
   * @en Whether the date is today.
   */
  today: boolean;
  /**
   * 是否落在已选范围内（范围模式）。
   * @en Whether the date falls within the selected range (range mode).
   */
  inRange: boolean;
  /**
   * 是否为范围起点。
   * @en Whether the date is the range start.
   */
  rangeStart: boolean;
  /**
   * 是否为范围终点。
   * @en Whether the date is the range end.
   */
  rangeEnd: boolean;
}

/** 日历面板插槽。 */
export interface Slots {
  /**
   * 自定义日期格内容；不传时显示日期数字。
   * @en Custom date cell content; shows the day number when omitted.
   */
  cell?: (props: CalendarCellSlotProps) => unknown;
}

/** 日历面板暴露。 */
export interface Expose {
  /** 根元素。 */
  root: HTMLElement | null;
  /** 聚焦当天或选中日期。 */
  focus: () => void;
  /** 切换到上一个月。 */
  prevMonth: () => void;
  /** 切换到下一个月。 */
  nextMonth: () => void;
  /**
   * 按月份偏移切换。
   * @en Shift the visible month by an amount.
   */
  goMonth: (amount: number) => void;
  /**
   * 以编程方式选中日期。
   * @en Select a date programmatically.
   */
  selectDate: (date: Date | string) => void;
}
</script>

<script setup lang="ts">
import { useComponentProps, useUiloLocale } from '@uilo/kit-config';
import { computed, nextTick, ref, watch } from 'vue';

import {
  addDays,
  addMonths,
  buildMonthMatrix,
  formatDate,
  isSameDay,
  isSameMonth,
  isWithinRange,
  parseDate,
  startOfDay,
  startOfMonth,
  startOfWeek,
  type CalendarWeek,
} from './date-utils';

const rawProps = withDefaults(defineProps<Props>(), {
  modelValue: null,
  mode: 'single',
  month: undefined,
  min: undefined,
  max: undefined,
  disabledDate: undefined,
  firstDayOfWeek: 1,
  showWeekNumbers: false,
  showToday: false,
  todayLabel: '',
  disabled: false,
  readOnly: false,
  label: '',
  ariaLabel: '',
  ariaLabelledby: '',
  ariaDescribedby: '',
});
const emit = defineEmits<Emits>();
const props = useComponentProps('UCalendar', rawProps);
const { localeName } = useUiloLocale();
defineSlots<Slots>();

const rootEl = ref<HTMLElement | null>(null);
const gridEl = ref<HTMLElement | null>(null);

const selectedStart = computed(() => {
  const value = props.modelValue;
  if (Array.isArray(value)) return parseDate(value[0]);
  return parseDate(value);
});
const selectedEnd = computed(() => {
  const value = props.modelValue;
  return Array.isArray(value) ? parseDate(value[1]) : null;
});

const innerMonth = ref(startOfMonth(selectedStart.value ?? new Date()));
const visibleMonth = computed(() => startOfMonth(parseDate(props.month) ?? innerMonth.value));
const today = startOfDay(new Date());
const DATE_KEY_FORMAT = 'yyyy-MM-dd';
const focusDate = ref(startOfDay(selectedStart.value ?? today));

const weeks = computed<CalendarWeek[]>(() =>
  buildMonthMatrix(visibleMonth.value, props.firstDayOfWeek),
);

const monthTitle = computed(() =>
  new Intl.DateTimeFormat(localeName.value, { year: 'numeric', month: 'long' }).format(
    visibleMonth.value,
  ),
);

const yearLabel = computed(() =>
  new Intl.DateTimeFormat(localeName.value, { year: 'numeric' }).format(visibleMonth.value),
);
const monthLabel = computed(() =>
  new Intl.DateTimeFormat(localeName.value, { month: 'long' }).format(visibleMonth.value),
);

const pickerMode = ref<'month' | 'year' | null>(null);
const quickPageYear = ref(visibleMonth.value.getFullYear());

const monthOptions = computed(() => {
  const year = visibleMonth.value.getFullYear();
  const formatter = new Intl.DateTimeFormat(localeName.value, { month: 'short' });
  return Array.from({ length: 12 }, (_, index) => ({
    value: index,
    label: formatter.format(new Date(year, index, 1)),
    selected: index === visibleMonth.value.getMonth(),
  }));
});

const yearOptions = computed(() => {
  const start = Math.floor(quickPageYear.value / 12) * 12;
  const current = visibleMonth.value.getFullYear();
  return Array.from({ length: 12 }, (_, index) => ({
    value: start + index,
    label: String(start + index),
    selected: start + index === current,
  }));
});

const quickTitle = computed(() => {
  if (pickerMode.value !== 'year') return yearLabel.value;
  const start = Math.floor(quickPageYear.value / 12) * 12;
  return `${start}–${start + 11}`;
});

const openQuickPicker = (mode: 'month' | 'year'): void => {
  if (props.disabled) return;
  pickerMode.value = pickerMode.value === mode ? null : mode;
  quickPageYear.value = visibleMonth.value.getFullYear();
};

const quickStep = (amount: number): void => {
  if (pickerMode.value === 'year') {
    quickPageYear.value += amount * 12;
    return;
  }
  quickPageYear.value += amount;
  applyMonth(new Date(quickPageYear.value, visibleMonth.value.getMonth(), 1));
};

const focusFirstOfMonth = (): void => {
  focusDate.value = startOfMonth(visibleMonth.value);
  void nextTick(() => {
    gridEl.value
      ?.querySelector<HTMLElement>(`[data-date="${formatDate(focusDate.value, DATE_KEY_FORMAT)}"]`)
      ?.focus();
  });
};

const selectMonth = (month: number): void => {
  applyMonth(new Date(visibleMonth.value.getFullYear(), month, 1));
  pickerMode.value = null;
  focusFirstOfMonth();
};

const selectYear = (year: number): void => {
  applyMonth(new Date(year, visibleMonth.value.getMonth(), 1));
  pickerMode.value = null;
  focusFirstOfMonth();
};

const selectToday = (): void => {
  if (props.disabled || props.readOnly) return;
  applyMonth(today);
  selectDate(today);
  focusDate.value = startOfDay(today);
};

const hoverDate = ref<Date | null>(null);
const swipedAt = ref(0);
const pointerStart = ref<{ x: number; y: number; id: number } | null>(null);

const onDayHover = (date: Date, event: PointerEvent): void => {
  if (props.mode !== 'range' || event.pointerType !== 'mouse') return;
  hoverDate.value = startOfDay(date);
};

const onGridLeave = (): void => {
  hoverDate.value = null;
};

const onGridPointerDown = (event: PointerEvent): void => {
  if (props.disabled || event.pointerType === 'mouse') return;
  pointerStart.value = { x: event.clientX, y: event.clientY, id: event.pointerId };
  try {
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
  } catch (error) {
    void error;
  }
};

const onGridPointerUp = (event: PointerEvent): void => {
  const start = pointerStart.value;
  pointerStart.value = null;
  if (!start || start.id !== event.pointerId) return;
  const deltaX = event.clientX - start.x;
  const deltaY = event.clientY - start.y;
  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.5) return;
  swipedAt.value = Date.now();
  goMonth(deltaX < 0 ? 1 : -1);
};

const weekdayLabels = computed(() => {
  const base = new Date(2024, 0, 1);
  const short = new Intl.DateTimeFormat(localeName.value, { weekday: 'short' });
  const long = new Intl.DateTimeFormat(localeName.value, { weekday: 'long' });
  return Array.from({ length: 7 }, (_, index) => {
    const weekday = (props.firstDayOfWeek + index) % 7;
    const date = addDays(base, (weekday + 6) % 7);
    return { short: short.format(date), long: long.format(date) };
  });
});

const fullDateFormatter = new Intl.DateTimeFormat(localeName.value, {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const isDateDisabled = (date: Date): boolean => {
  if (props.disabled) return true;
  const min = parseDate(props.min);
  const max = parseDate(props.max);
  const day = startOfDay(date).getTime();
  if (min && day < startOfDay(min).getTime()) return true;
  if (max && day > startOfDay(max).getTime()) return true;
  return props.disabledDate ? props.disabledDate(date) : false;
};

const emitValue = (value: CalendarValue): void => {
  emit('update:modelValue', value);
  emit('change', value);
};

const selectDate = (date: Date): void => {
  if (props.disabled || props.readOnly || isDateDisabled(date)) return;
  if (Date.now() - swipedAt.value < 350) return;
  focusDate.value = startOfDay(date);
  if (props.mode === 'range') {
    const start = selectedStart.value;
    const end = selectedEnd.value;
    let next: [Date, Date | null];
    if (!start || end) next = [date, null];
    else if (date.getTime() < start.getTime()) next = [date, start];
    else next = [start, date];
    emitValue(next);
    return;
  }
  emitValue(date);
};

const applyMonth = (date: Date): void => {
  const next = startOfMonth(date);
  if (!parseDate(props.month)) innerMonth.value = next;
  hoverDate.value = null;
  emit('panelChange', next);
};

const goMonth = (amount: number): void => {
  if (props.disabled) return;
  const next = addMonths(visibleMonth.value, amount);
  applyMonth(next);
  focusDate.value = startOfDay(addMonths(focusDate.value, amount));
};

const moveFocus = (date: Date): void => {
  focusDate.value = startOfDay(date);
  if (!isSameMonth(date, visibleMonth.value)) applyMonth(date);
  void nextTick(() => {
    gridEl.value
      ?.querySelector<HTMLElement>(`[data-date="${formatDate(date, DATE_KEY_FORMAT)}"]`)
      ?.focus();
  });
};

const DAY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

const onKeydown = (event: KeyboardEvent): void => {
  if (props.disabled) return;
  const current = focusDate.value;
  const step = DAY_STEPS[event.key];
  if (step !== undefined) {
    event.preventDefault();
    moveFocus(addDays(current, step));
    return;
  }
  let next: Date;
  switch (event.key) {
    case 'Home':
      next = startOfWeek(current, props.firstDayOfWeek);
      break;
    case 'End':
      next = addDays(startOfWeek(current, props.firstDayOfWeek), 6);
      break;
    case 'PageUp':
      next = addMonths(current, event.shiftKey ? -12 : -1);
      break;
    case 'PageDown':
      next = addMonths(current, event.shiftKey ? 12 : 1);
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      selectDate(current);
      return;
    default:
      return;
  }
  event.preventDefault();
  moveFocus(next);
};

const onDayFocus = (date: Date): void => {
  focusDate.value = startOfDay(date);
};

const previewRange = computed(() => {
  if (props.mode !== 'range') return null;
  const start = selectedStart.value;
  const hover = hoverDate.value;
  if (!start || selectedEnd.value || !hover) return null;
  return start.getTime() <= hover.getTime() ? ([start, hover] as const) : ([hover, start] as const);
});

const isPreviewStart = (date: Date): boolean => {
  const preview = previewRange.value;
  return Boolean(preview && isSameDay(date, preview[0]));
};

const isPreviewEnd = (date: Date): boolean => {
  const preview = previewRange.value;
  return Boolean(preview && isSameDay(date, preview[1]));
};

const isInsidePreview = (date: Date): boolean => {
  const preview = previewRange.value;
  if (!preview) return false;
  if (isSameDay(date, preview[0]) || isSameDay(date, preview[1])) return false;
  return isWithinRange(date, preview[0], preview[1]);
};

const isInSelectedRange = (date: Date): boolean => {
  const start = selectedStart.value;
  const end = selectedEnd.value;
  if (props.mode !== 'range') return false;
  if (!start || !end) return false;
  return isWithinRange(date, start, end);
};

const dayState = (date: Date) => {
  const start = selectedStart.value;
  const end = selectedEnd.value;
  return {
    'is-today': isSameDay(date, today),
    'is-selected': isSameDay(date, start) || isSameDay(date, end),
    'is-range-start': props.mode === 'range' && isSameDay(date, start),
    'is-range-end': props.mode === 'range' && isSameDay(date, end),
    'is-in-range': isInSelectedRange(date),
    'is-preview-start': isPreviewStart(date),
    'is-preview-end': isPreviewEnd(date),
    'is-preview-range': isInsidePreview(date),
    'is-disabled': isDateDisabled(date),
    'is-outside': !isSameMonth(date, visibleMonth.value),
  };
};

const dayAriaSelected = (date: Date): boolean =>
  isSameDay(date, selectedStart.value) || isSameDay(date, selectedEnd.value);

const cellSlotProps = (date: Date): CalendarCellSlotProps => ({
  date,
  dayNumber: date.getDate(),
  inMonth: isSameMonth(date, visibleMonth.value),
  selected: dayAriaSelected(date),
  disabled: isDateDisabled(date),
  today: isSameDay(date, today),
  inRange: isInSelectedRange(date),
  rangeStart: props.mode === 'range' && isSameDay(date, selectedStart.value),
  rangeEnd: props.mode === 'range' && isSameDay(date, selectedEnd.value),
});

watch(
  () => props.modelValue,
  () => {
    const start = selectedStart.value;
    if (!start) return;
    if (!isSameMonth(focusDate.value, start)) focusDate.value = startOfDay(start);
    if (!parseDate(props.month) && !isSameMonth(visibleMonth.value, start)) {
      innerMonth.value = startOfMonth(start);
    }
  },
  { deep: true },
);

const focus = (): void => {
  gridEl.value
    ?.querySelector<HTMLElement>(`[data-date="${formatDate(focusDate.value, DATE_KEY_FORMAT)}"]`)
    ?.focus();
};

defineExpose({
  get root(): HTMLElement | null {
    return rootEl.value;
  },
  focus,
  prevMonth: () => goMonth(-1),
  nextMonth: () => goMonth(1),
  goMonth,
  selectDate: (date: Date | string) => {
    const parsed = parseDate(date);
    if (parsed) selectDate(parsed);
  },
});
</script>

<template>
  <div
    ref="rootEl"
    class="u-calendar"
    :class="{
      'u-calendar--range': mode === 'range',
      'is-disabled': disabled,
      'is-readonly': readOnly,
    }"
  >
    <div class="u-calendar__header">
      <button
        type="button"
        class="u-calendar__nav"
        tabindex="-1"
        aria-hidden="true"
        @click="goMonth(-1)"
      >
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <div class="u-calendar__title" aria-live="polite">
        <button
          type="button"
          class="u-calendar__title-part"
          :aria-label="yearLabel"
          :aria-expanded="pickerMode === 'year'"
          aria-haspopup="dialog"
          @click="openQuickPicker('year')"
        >
          {{ yearLabel }}
        </button>
        <button
          type="button"
          class="u-calendar__title-part"
          :aria-label="monthLabel"
          :aria-expanded="pickerMode === 'month'"
          aria-haspopup="dialog"
          @click="openQuickPicker('month')"
        >
          {{ monthLabel }}
        </button>
      </div>
      <button
        type="button"
        class="u-calendar__nav"
        tabindex="-1"
        aria-hidden="true"
        @click="goMonth(1)"
      >
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </div>

    <div v-if="pickerMode" class="u-calendar__quick" role="group" :aria-label="monthTitle">
      <div class="u-calendar__quick-header">
        <button
          type="button"
          class="u-calendar__nav"
          :aria-label="pickerMode === 'year' ? yearLabel : monthLabel"
          @click="quickStep(-1)"
        >
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span class="u-calendar__quick-title">{{ quickTitle }}</span>
        <button
          type="button"
          class="u-calendar__nav"
          :aria-label="pickerMode === 'year' ? yearLabel : monthLabel"
          @click="quickStep(1)"
        >
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div class="u-calendar__quick-grid">
        <button
          v-for="option in pickerMode === 'month' ? monthOptions : yearOptions"
          :key="option.value"
          type="button"
          class="u-calendar__quick-cell"
          :class="{ 'is-selected': option.selected }"
          :aria-pressed="option.selected ? 'true' : 'false'"
          @click="pickerMode === 'month' ? selectMonth(option.value) : selectYear(option.value)"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <div
      ref="gridEl"
      class="u-calendar__grid"
      role="grid"
      :class="{ 'is-week-numbers': showWeekNumbers }"
      :aria-label="ariaLabel || label || undefined"
      :aria-labelledby="ariaLabelledby || undefined"
      :aria-describedby="ariaDescribedby || undefined"
      :aria-disabled="disabled ? 'true' : undefined"
      :aria-readonly="readOnly ? 'true' : undefined"
      :aria-multiselectable="mode === 'range' ? 'true' : undefined"
      @keydown="onKeydown"
      @pointerdown="onGridPointerDown"
      @pointerup="onGridPointerUp"
      @pointerleave="onGridLeave"
    >
      <div class="u-calendar__week" role="row">
        <span
          v-if="showWeekNumbers"
          class="u-calendar__weekday u-calendar__weekday--week"
          role="columnheader"
          aria-hidden="true"
        />
        <span
          v-for="(weekday, index) in weekdayLabels"
          :key="index"
          class="u-calendar__weekday"
          role="columnheader"
          :aria-label="weekday.long"
        >
          {{ weekday.short }}
        </span>
      </div>

      <div v-for="week in weeks" :key="week.key" class="u-calendar__week" role="row">
        <span v-if="showWeekNumbers" class="u-calendar__week-number" role="rowheader">
          {{ week.weekNumber }}
        </span>
        <button
          v-for="day in week.days"
          :key="day.date.getTime()"
          type="button"
          class="u-calendar__day"
          :class="dayState(day.date)"
          role="gridcell"
          :data-date="formatDate(day.date, DATE_KEY_FORMAT)"
          :tabindex="isSameDay(day.date, focusDate) ? 0 : -1"
          :aria-selected="dayAriaSelected(day.date) ? 'true' : 'false'"
          :aria-disabled="isDateDisabled(day.date) ? 'true' : undefined"
          :aria-current="isSameDay(day.date, today) ? 'date' : undefined"
          :aria-label="fullDateFormatter.format(day.date)"
          :disabled="isDateDisabled(day.date)"
          @click="selectDate(day.date)"
          @focus="onDayFocus(day.date)"
          @pointerenter="onDayHover(day.date, $event)"
        >
          <slot name="cell" v-bind="cellSlotProps(day.date)">{{ day.date.getDate() }}</slot>
        </button>
      </div>
    </div>

    <div v-if="showToday" class="u-calendar__footer">
      <button
        type="button"
        class="u-calendar__today"
        :aria-label="todayLabel || label || undefined"
        @click="selectToday"
      >
        <span v-if="todayLabel">{{ todayLabel }}</span>
        <span v-else class="u-calendar__today-dot" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.u-calendar {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  color: var(--uilo-color-text-primary);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-13);
}

.u-calendar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--uilo-space-2);
}

.u-calendar__title {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: var(--uilo-space-1);
  min-width: 0;
  overflow: hidden;
  color: var(--uilo-color-text-primary);
  font-size: var(--uilo-font-size-14);
  font-weight: var(--uilo-font-weight-medium);
  text-align: center;
  white-space: nowrap;
}

.u-calendar__title-part {
  min-width: 0;
  padding: var(--uilo-space-1) var(--uilo-space-2);
  border: var(--uilo-border-width-hairline) solid transparent;
  border-radius: var(--uilo-radius-sm);
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}


.u-calendar__quick {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  min-width: 0;
  padding: var(--uilo-space-2);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-md);
  background: var(--uilo-color-bg-surface);
}

.u-calendar__quick-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--uilo-space-2);
}

.u-calendar__quick-title {
  flex: 1;
  min-width: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
  text-align: center;
}

.u-calendar__quick-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--uilo-space-1);
  min-width: 0;
}

.u-calendar__quick-cell {
  min-width: 0;
  min-height: var(--uilo-size-32);
  padding: 0 var(--uilo-space-1);
  border: var(--uilo-border-width-hairline) solid transparent;
  border-radius: var(--uilo-radius-sm);
  background: transparent;
  color: var(--uilo-color-text-primary);
  cursor: pointer;
  font: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.u-calendar__quick-cell.is-selected {
  background: var(--uilo-color-action-primary);
  color: var(--uilo-color-action-primary-fg);
  font-weight: var(--uilo-font-weight-medium);
}


.u-calendar__footer {
  display: flex;
  justify-content: center;
  min-width: 0;
}

.u-calendar__today {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--uilo-size-32);
  padding: 0 var(--uilo-space-3);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-sm);
  background: transparent;
  color: var(--uilo-color-text-secondary);
  cursor: pointer;
  font: inherit;
  font-size: var(--uilo-font-size-13);
}


.u-calendar__today-dot {
  width: var(--uilo-size-8);
  height: var(--uilo-size-8);
  border: var(--uilo-border-width-hairline) solid currentcolor;
  border-radius: var(--uilo-radius-full);
}

.u-calendar__nav {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--uilo-size-32);
  height: var(--uilo-size-32);
  padding: 0;
  border: var(--uilo-border-width-hairline) solid transparent;
  border-radius: var(--uilo-radius-sm);
  background: transparent;
  color: var(--uilo-color-text-secondary);
  cursor: pointer;
}

.u-calendar__nav svg {
  width: var(--uilo-size-16);
  height: var(--uilo-size-16);
}

.u-calendar__nav path {
  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}


.u-calendar__grid {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-pixel-offset);
  min-width: 0;
  overscroll-behavior-x: contain;
  touch-action: pan-y;
}

.u-calendar__week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--uilo-pixel-offset);
  min-width: 0;
}

.u-calendar__grid.is-week-numbers .u-calendar__week {
  grid-template-columns: var(--uilo-size-24) repeat(7, minmax(0, 1fr));
}

.u-calendar__weekday {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding-block: var(--uilo-space-1);
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
  font-weight: var(--uilo-font-weight-medium);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.u-calendar__week-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}

.u-calendar__day {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 0;
  min-height: var(--uilo-size-32);
  padding: 0 var(--uilo-space-1);
  border: var(--uilo-border-width-hairline) solid transparent;
  border-radius: var(--uilo-radius-sm);
  background: transparent;
  color: var(--uilo-color-text-primary);
  cursor: pointer;
  font: inherit;
  font-variant-numeric: tabular-nums;
  transition:
    background-color var(--uilo-duration-fast) var(--uilo-ease-out),
    color var(--uilo-duration-fast) var(--uilo-ease-out);
}

.u-calendar__day.is-outside {
  color: var(--uilo-color-text-muted);
}

.u-calendar__day.is-today {
  border-color: var(--uilo-color-border-strong);
}

.u-calendar__day.is-in-range,
.u-calendar__day.is-preview-range {
  border-radius: 0;
  background: var(--uilo-color-action-subtle);
  color: var(--uilo-color-action-subtle-fg);
}

.u-calendar__day.is-preview-start,
.u-calendar__day.is-preview-end {
  background: var(--uilo-color-action-subtle);
  color: var(--uilo-color-action-subtle-fg);
  outline: var(--uilo-border-width-hairline) dashed var(--uilo-color-action-primary);
  outline-offset: calc(-1 * var(--uilo-border-width-hairline));
}

.u-calendar__day.is-range-start,
.u-calendar__day.is-range-end {
  background: var(--uilo-color-action-primary);
  color: var(--uilo-color-action-primary-fg);
}

.u-calendar__day.is-selected {
  background: var(--uilo-color-action-primary);
  color: var(--uilo-color-action-primary-fg);
  font-weight: var(--uilo-font-weight-medium);
}

.u-calendar__day.is-disabled {
  color: var(--uilo-color-text-disabled);
  cursor: not-allowed;
}

.u-calendar__day.is-disabled.is-selected {
  opacity: 0.6;
}


.u-calendar.is-disabled {
  opacity: 0.7;
}

@media (hover: hover) and (pointer: fine) {
  .u-calendar__nav:hover {
    border-color: var(--uilo-color-border-default);
    background: var(--uilo-color-bg-subtle);
  }

  .u-calendar__day:not(.is-disabled, .is-selected, .is-range-start, .is-range-end):hover {
    background: var(--uilo-color-bg-subtle);
  }

  .u-calendar__title-part:hover,
  .u-calendar__today:hover {
    border-color: var(--uilo-color-border-default);
    background: var(--uilo-color-bg-subtle);
  }

  .u-calendar__quick-cell:not(.is-selected):hover {
    background: var(--uilo-color-bg-subtle);
  }
}

@media (pointer: coarse), (any-pointer: coarse) {
  .u-calendar__nav {
    width: var(--uilo-size-44);
    height: var(--uilo-size-44);
  }

  .u-calendar__day {
    min-height: var(--uilo-size-44);
    font-size: var(--uilo-font-size-16);
  }

  .u-calendar__weekday,
  .u-calendar__week-number {
    font-size: var(--uilo-font-size-12);
  }

  .u-calendar__quick-cell,
  .u-calendar__today {
    min-height: var(--uilo-size-44);
    font-size: var(--uilo-font-size-16);
  }

  .u-calendar__header {
    position: sticky;
    top: 0;
    z-index: 1;
    padding-block: var(--uilo-space-1);
    background: var(--uilo-color-bg-surface);
  }
}

:global(html[data-uilo-touch] .u-calendar__nav) {
  width: var(--uilo-size-44);
  height: var(--uilo-size-44);
}

:global(html[data-uilo-touch] .u-calendar__day) {
  min-height: var(--uilo-size-44);
  font-size: var(--uilo-font-size-16);
}

:global(html[data-uilo-touch] .u-calendar__quick-cell),
:global(html[data-uilo-touch] .u-calendar__today) {
  min-height: var(--uilo-size-44);
  font-size: var(--uilo-font-size-16);
}

:global(html[data-uilo-touch] .u-calendar__header) {
  position: sticky;
  top: 0;
  z-index: 1;
  padding-block: var(--uilo-space-1);
  background: var(--uilo-color-bg-surface);
}
</style>
