/**
 * 日期输入：`Date`、ISO/日期字符串或空值。
 * @en Date input: a `Date`, an ISO/date string, or an empty value.
 */
export type DateInput = Date | string | null | undefined;

/**
 * 周起始日：0 为周日、1 为周一，依次到 6 为周六。
 * @en Week start day: 0 for Sunday, 1 for Monday, through 6 for Saturday.
 */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** 面板网格中的一天。 */
export interface CalendarDay {
  /** 该天零点时间。 */
  date: Date;
  /** 是否属于当前展示月份。 */
  inMonth: boolean;
}

/** 面板网格中的一周。 */
export interface CalendarWeek {
  /** 周键，稳定用于渲染。 */
  key: string;
  /** ISO 周序号。 */
  weekNumber: number;
  /** 一周七天。 */
  days: CalendarDay[];
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const WEEK_NUMBER = 604_800_000;

const pad = (value: number): string => String(value).padStart(2, '0');

const valid = (date: Date): Date | null => (Number.isNaN(date.getTime()) ? null : date);

/**
 * 复制为当天零点（本地时间）。
 * @en Copy to the start of the day in local time.
 * @param date 源日期。
 * @returns 新的当天零点日期。
 */
export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * 当天零点之后的天数偏移。
 * @en Offset by days from the start of the day.
 * @param date 源日期。
 * @param amount 天数，可为负数。
 * @returns 新的日期。
 */
export const addDays = (date: Date, amount: number): Date => {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
  return next;
};

/**
 * 月份偏移，日期越界时收敛到目标月最后一天。
 * @en Offset by months, clamping the day to the target month end.
 * @param date 源日期。
 * @param amount 月份数，可为负数。
 * @returns 新的日期。
 */
export const addMonths = (date: Date, amount: number): Date => {
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + amount;
  const monthEnd = new Date(targetYear, targetMonth + 1, 0).getDate();
  return new Date(targetYear, targetMonth, Math.min(date.getDate(), monthEnd));
};

/**
 * 年份偏移，2 月 29 日收敛到 2 月 28 日。
 * @en Offset by years, clamping February 29 to February 28.
 * @param date 源日期。
 * @param amount 年份数，可为负数。
 * @returns 新的日期。
 */
export const addYears = (date: Date, amount: number): Date => addMonths(date, amount * 12);

/**
 * 当月第一天零点。
 * @en Start of the month.
 * @param date 源日期。
 * @returns 当月第一天。
 */
export const startOfMonth = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), 1);

/**
 * 当月最后一天零点。
 * @en End of the month (last day at midnight).
 * @param date 源日期。
 * @returns 当月最后一天。
 */
export const endOfMonth = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth() + 1, 0);

/**
 * 当月天数。
 * @en Number of days in the month.
 * @param date 源日期。
 * @returns 天数。
 */
export const getDaysInMonth = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

/**
 * 指定周起始日的当周第一天。
 * @en First day of the week for the given week start.
 * @param date 源日期。
 * @param firstDayOfWeek 周起始日，0 为周日、1 为周一，依次到 6 为周六。
 * @returns 当周第一天。
 */
export const startOfWeek = (date: Date, firstDayOfWeek: WeekStart = 1): Date => {
  const offset = (date.getDay() - firstDayOfWeek + 7) % 7;
  return addDays(startOfDay(date), -offset);
};

/**
 * 是否同一天（仅比较年月日）。
 * @en Whether two dates fall on the same calendar day.
 */
export const isSameDay = (left: Date | null, right: Date | null): boolean =>
  Boolean(
    left &&
    right &&
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate(),
  );

/**
 * 是否同年同月。
 * @en Whether two dates fall in the same year and month.
 */
export const isSameMonth = (left: Date | null, right: Date | null): boolean =>
  Boolean(
    left &&
    right &&
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth(),
  );

/**
 * 是否同年。
 * @en Whether two dates fall in the same year.
 */
export const isSameYear = (left: Date | null, right: Date | null): boolean =>
  Boolean(left && right && left.getFullYear() === right.getFullYear());

/**
 * 解析日期输入为本地 `Date`；日期字符串按本地时区解析，避免 UTC 偏移。
 * @en Parse a date input into a local `Date`; date-only strings use the local timezone.
 * @param value 日期输入。
 * @returns 合法日期或 `null`。
 */
export const parseDate = (value: DateInput): Date | null => {
  if (!value) return null;
  if (value instanceof Date) return valid(new Date(value.getTime()));
  const trimmed = value.trim();
  if (!trimmed) return null;
  const dateOnly = DATE_ONLY.exec(trimmed);
  if (dateOnly) {
    return valid(new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])));
  }
  return valid(new Date(trimmed));
};

/**
 * ISO 周序号（1–53）。
 * @en ISO week number (1–53).
 * @param date 源日期。
 * @returns 周序号。
 */
export const getWeekNumber = (date: Date): number => {
  const target = startOfDay(date);
  const thursday = addDays(target, 3 - ((target.getDay() + 6) % 7));
  const yearStart = new Date(thursday.getFullYear(), 0, 1);
  return Math.floor((thursday.getTime() - yearStart.getTime()) / WEEK_NUMBER) + 1;
};

/**
 * 按模式格式化日期；支持 `yyyy`、`MM`、`dd`、`HH`、`mm`、`ss`、`Q` 标记。
 * @en Format a date; supports `yyyy`, `MM`, `dd`, `HH`, `mm`, `ss` and `Q` tokens.
 * @param date 日期；空值返回空字符串。
 * @param pattern 格式模板，默认 `yyyy-MM-dd`。
 * @returns 格式化文本。
 */
export const formatDate = (date: Date | null | undefined, pattern = 'yyyy-MM-dd'): string => {
  if (!date) return '';
  const tokens: Record<string, string> = {
    yyyy: String(date.getFullYear()),
    MM: pad(date.getMonth() + 1),
    dd: pad(date.getDate()),
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
    Q: String(Math.floor(date.getMonth() / 3) + 1),
  };
  return pattern.replace(/yyyy|MM|dd|HH|mm|ss|Q/g, (token) => tokens[token] ?? token);
};

/**
 * 把日期收敛到 `[min, max]` 区间。
 * @en Clamp a date into the `[min, max]` range.
 * @param date 源日期。
 * @param min 下界，可空。
 * @param max 上界，可空。
 * @returns 收敛后的新日期。
 */
export const clampDate = (date: Date, min?: DateInput, max?: DateInput): Date => {
  const lower = parseDate(min);
  const upper = parseDate(max);
  if (lower && date.getTime() < lower.getTime()) return new Date(lower.getTime());
  if (upper && date.getTime() > upper.getTime()) return new Date(upper.getTime());
  return new Date(date.getTime());
};

/**
 * 是否落在闭区间 `[start, end]`。
 * @en Whether the date falls in the inclusive `[start, end]` range.
 */
export const isWithinRange = (date: Date, start: Date | null, end: Date | null): boolean =>
  Boolean(start && end && date.getTime() >= start.getTime() && date.getTime() <= end.getTime());

/**
 * 构建固定 6 周的月份网格。
 * @en Build a fixed six-week month grid.
 * @param anchor 参照日期，取所在月份。
 * @param firstDayOfWeek 周起始日，0 为周日、1 为周一，依次到 6 为周六。
 * @returns 六周数据。
 */
export const buildMonthMatrix = (anchor: Date, firstDayOfWeek: WeekStart = 1): CalendarWeek[] => {
  const monthStart = startOfMonth(anchor);
  const gridStart = startOfWeek(monthStart, firstDayOfWeek);
  const weeks: CalendarWeek[] = [];
  for (let weekIndex = 0; weekIndex < 6; weekIndex += 1) {
    const days: CalendarDay[] = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = addDays(gridStart, weekIndex * 7 + dayIndex);
      days.push({ date, inMonth: isSameMonth(date, monthStart) });
    }
    const first = days[0]?.date ?? gridStart;
    weeks.push({
      key: formatDate(first, 'yyyy-MM-dd'),
      weekNumber: getWeekNumber(first),
      days,
    });
  }
  return weeks;
};
