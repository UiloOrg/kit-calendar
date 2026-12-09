import './components-default';

export { default as UCalendar } from './UCalendar.vue';
export type {
  CalendarCellSlotProps,
  CalendarMode,
  CalendarModelValue,
  CalendarValue,
  Emits as CalendarEmits,
  Expose as CalendarExpose,
  Props as CalendarProps,
  Slots as CalendarSlots,
} from './UCalendar.vue';
export type { CalendarDay, CalendarWeek, DateInput, WeekStart } from './date-utils';
export {
  addDays,
  addMonths,
  addYears,
  buildMonthMatrix,
  clampDate,
  endOfMonth,
  formatDate,
  getDaysInMonth,
  getWeekNumber,
  isSameDay,
  isSameMonth,
  isSameYear,
  isWithinRange,
  parseDate,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from './date-utils';
