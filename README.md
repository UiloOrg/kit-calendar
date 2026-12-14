<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UCalendar Calendar

English | [简体中文](https://github.com/UiloOrg/kit-calendar/blob/main/README.zh-CN.md)

> Auto-generated. Edit TSDoc in the component `<script>` block, copy in `src/i18n/*.json`, or `uilo` in `package.json`, then run `pnpm docs:gen`.

A single-month date panel with single and range selection, min/max dates, disabled rules, week numbers, a date cell slot and full keyboard support.

- Category: Form
- Since: 0.1.0
- Repository: [UiloOrg/kit-calendar](https://github.com/UiloOrg/kit-calendar)
- Documentation: [uiloorg.github.io/kit/components/calendar](https://uiloorg.github.io/kit/components/calendar)

## Install

```bash
pnpm add @uilo/kit-calendar
```

## Usage

```ts
import { UCalendar } from '@uilo/kit-calendar';
```

## Examples

### Basic usage

```vue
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
```

### Range selection

```vue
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
      today-label="Today"
      :first-day-of-week="0"
      label="Date range"
    />
    <p class="demo__hint">
      Hover a day to preview the range; the week starts on Sunday and ISO week numbers are shown.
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
```

### Limits and disabled dates

```vue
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
    <p class="demo__hint">Only weekdays in 2026 can be selected; other dates are disabled.</p>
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
```

### Read-only and disabled

```vue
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
```

### Controlled month and events

```vue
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
```

### Custom date cell

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
const isMarked = (date: Date): boolean => date.getDate() % 5 === 0;
</script>

<template>
  <div class="demo">
    <UCalendar v-model="value" label="Marked dates">
      <template #cell="{ date, dayNumber, inMonth }">
        <span class="demo__cell">
          {{ dayNumber }}
          <span v-if="inMonth && isMarked(date)" class="demo__dot" aria-hidden="true" />
        </span>
      </template>
    </UCalendar>
    <p class="demo__hint">
      The cell slot adds a dot every fifth day; the slot renders the day number itself.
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
```

## API

### Props

| Prop               | Type                              | Default    | Description                                           |
| ------------------ | --------------------------------- | ---------- | ----------------------------------------------------- |
| `modelValue?`      | `CalendarModelValue`              | `null`     | Bound value; [start, end] in range mode.              |
| `mode?`            | `CalendarMode`                    | `'single'` | Selection mode: single or range.                      |
| `month?`           | `Date \| string \| null`          | `—`        | Controlled visible month; update it from panelChange. |
| `min?`             | `Date \| string \| null`          | `—`        | Earliest selectable date.                             |
| `max?`             | `Date \| string \| null`          | `—`        | Latest selectable date.                               |
| `disabledDate?`    | `(date: Date) => boolean`         | `—`        | Custom disabled rule.                                 |
| `firstDayOfWeek?`  | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1`        | Week start day: 0 for Sunday through 6 for Saturday.  |
| `showWeekNumbers?` | `boolean`                         | `false`    | Show ISO week numbers.                                |
| `showToday?`       | `boolean`                         | `false`    | Show the back-to-today button.                        |
| `todayLabel?`      | `string`                          | `''`       | Today button text; shows an icon only when empty.     |
| `disabled?`        | `boolean`                         | `false`    | Disable the whole panel.                              |
| `readOnly?`        | `boolean`                         | `false`    | Read-only; focusable but not editable.                |
| `label?`           | `string`                          | `''`       | Accessible name.                                      |
| `ariaLabel?`       | `string`                          | `''`       | Accessible name override.                             |
| `ariaLabelledby?`  | `string`                          | `''`       | Id of the visible label.                              |
| `ariaDescribedby?` | `string`                          | `''`       | Id of the hint text.                                  |

### Events

| Event               | Payload                  | Description            |
| ------------------- | ------------------------ | ---------------------- |
| `update:modelValue` | `[value: CalendarValue]` | Bound value changed.   |
| `change`            | `[value: CalendarValue]` | Value changed.         |
| `panelChange`       | `[month: Date]`          | Visible month changed. |

### Exposed API

| Method       | Type                             | Description                           |
| ------------ | -------------------------------- | ------------------------------------- |
| `root`       | `HTMLElement \| null`            | —                                     |
| `focus`      | `() => void`                     | —                                     |
| `prevMonth`  | `() => void`                     | —                                     |
| `nextMonth`  | `() => void`                     | —                                     |
| `goMonth`    | `(amount: number) => void`       | Shift the visible month by an amount. |
| `selectDate` | `(date: Date \| string) => void` | Select a date programmatically.       |

### Slots

| Slot   | Payload | Description                                                  |
| ------ | ------- | ------------------------------------------------------------ |
| `cell` | —       | Custom date cell content; shows the day number when omitted. |

### Type definitions

#### `CalendarModelValue`

Calendar bound value: a date for single mode, `[start, end]` for range mode.

```ts
Date | string | null | [Date | string | null, Date | string | null];
```

#### `CalendarMode`

Calendar selection mode.

```ts
'single' | 'range';
```

#### `CalendarValue`

Calendar event value; range mode emits `[start, end]`.

```ts
Date | [Date, Date | null] | null;
```

#### `CalendarCellSlotProps`

Date cell slot scope.

| Field        | Type      | Default | Description                                                    |
| ------------ | --------- | ------- | -------------------------------------------------------------- |
| `date`       | `Date`    | `—`     | Date of the cell.                                              |
| `dayNumber`  | `number`  | `—`     | Day number.                                                    |
| `inMonth`    | `boolean` | `—`     | Whether the date belongs to the displayed month.               |
| `selected`   | `boolean` | `—`     | Whether the date is selected.                                  |
| `disabled`   | `boolean` | `—`     | Whether the date is disabled.                                  |
| `today`      | `boolean` | `—`     | Whether the date is today.                                     |
| `inRange`    | `boolean` | `—`     | Whether the date falls within the selected range (range mode). |
| `rangeStart` | `boolean` | `—`     | Whether the date is the range start.                           |
| `rangeEnd`   | `boolean` | `—`     | Whether the date is the range end.                             |

#### `DateInput`

Date input: a `Date`, an ISO/date string, or an empty value.

```ts
Date | string | null | undefined;
```

#### `WeekStart`

Week start day: 0 for Sunday, 1 for Monday, through 6 for Saturday.

```ts
0 | 1 | 2 | 3 | 4 | 5 | 6;
```

#### `CalendarDay`

| Field     | Type      | Default | Description |
| --------- | --------- | ------- | ----------- |
| `date`    | `Date`    | `—`     | —           |
| `inMonth` | `boolean` | `—`     | —           |

#### `CalendarWeek`

| Field        | Type            | Default | Description |
| ------------ | --------------- | ------- | ----------- |
| `key`        | `string`        | `—`     | —           |
| `weekNumber` | `number`        | `—`     | —           |
| `days`       | `CalendarDay[]` | `—`     | —           |

### Functions

#### `startOfDay`

```ts
startOfDay(date: Date): Date
```

Copy to the start of the day in local time.

| Parameter | Type   | Default | Description |
| --------- | ------ | ------- | ----------- |
| `date`    | `Date` | —       | —           |

**Returns**：`Date`

#### `addDays`

```ts
addDays(date: Date, amount: number): Date
```

Offset by days from the start of the day.

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `date`    | `Date`   | —       | —           |
| `amount`  | `number` | —       | —           |

**Returns**：`Date`

#### `addMonths`

```ts
addMonths(date: Date, amount: number): Date
```

Offset by months, clamping the day to the target month end.

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `date`    | `Date`   | —       | —           |
| `amount`  | `number` | —       | —           |

**Returns**：`Date`

#### `addYears`

```ts
addYears(date: Date, amount: number): Date
```

Offset by years, clamping February 29 to February 28.

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `date`    | `Date`   | —       | —           |
| `amount`  | `number` | —       | —           |

**Returns**：`Date`

#### `startOfMonth`

```ts
startOfMonth(date: Date): Date
```

Start of the month.

| Parameter | Type   | Default | Description |
| --------- | ------ | ------- | ----------- |
| `date`    | `Date` | —       | —           |

**Returns**：`Date`

#### `endOfMonth`

```ts
endOfMonth(date: Date): Date
```

End of the month (last day at midnight).

| Parameter | Type   | Default | Description |
| --------- | ------ | ------- | ----------- |
| `date`    | `Date` | —       | —           |

**Returns**：`Date`

#### `getDaysInMonth`

```ts
getDaysInMonth(date: Date): number
```

Number of days in the month.

| Parameter | Type   | Default | Description |
| --------- | ------ | ------- | ----------- |
| `date`    | `Date` | —       | —           |

**Returns**：`number`

#### `startOfWeek`

```ts
startOfWeek(date: Date, firstDayOfWeek?: WeekStart): Date
```

First day of the week for the given week start.

| Parameter         | Type        | Default | Description |
| ----------------- | ----------- | ------- | ----------- |
| `date`            | `Date`      | —       | —           |
| `firstDayOfWeek?` | `WeekStart` | `1`     | —           |

**Returns**：`Date`

#### `isSameDay`

```ts
isSameDay(left: Date | null, right: Date | null): boolean
```

Whether two dates fall on the same calendar day.

| Parameter | Type           | Default | Description |
| --------- | -------------- | ------- | ----------- |
| `left`    | `Date \| null` | —       | —           |
| `right`   | `Date \| null` | —       | —           |

**Returns**：`boolean`

#### `isSameMonth`

```ts
isSameMonth(left: Date | null, right: Date | null): boolean
```

Whether two dates fall in the same year and month.

| Parameter | Type           | Default | Description |
| --------- | -------------- | ------- | ----------- |
| `left`    | `Date \| null` | —       | —           |
| `right`   | `Date \| null` | —       | —           |

**Returns**：`boolean`

#### `isSameYear`

```ts
isSameYear(left: Date | null, right: Date | null): boolean
```

Whether two dates fall in the same year.

| Parameter | Type           | Default | Description |
| --------- | -------------- | ------- | ----------- |
| `left`    | `Date \| null` | —       | —           |
| `right`   | `Date \| null` | —       | —           |

**Returns**：`boolean`

#### `parseDate`

```ts
parseDate(value: DateInput): Date | null
```

Parse a date input into a local `Date`; date-only strings use the local timezone.

| Parameter | Type        | Default | Description |
| --------- | ----------- | ------- | ----------- |
| `value`   | `DateInput` | —       | —           |

**Returns**：`Date | null`

#### `getWeekNumber`

```ts
getWeekNumber(date: Date): number
```

ISO week number (1–53).

| Parameter | Type   | Default | Description |
| --------- | ------ | ------- | ----------- |
| `date`    | `Date` | —       | —           |

**Returns**：`number`

#### `formatDate`

```ts
formatDate(date: Date | null | undefined, pattern?: string): string
```

Format a date; supports `yyyy`, `MM`, `dd`, `HH`, `mm`, `ss` and `Q` tokens.

| Parameter  | Type                        | Default        | Description |
| ---------- | --------------------------- | -------------- | ----------- |
| `date`     | `Date \| null \| undefined` | —              | —           |
| `pattern?` | `string`                    | `'yyyy-MM-dd'` | —           |

**Returns**：`string`

#### `clampDate`

```ts
clampDate(date: Date, min?: DateInput, max?: DateInput): Date
```

Clamp a date into the `[min, max]` range.

| Parameter | Type        | Default | Description |
| --------- | ----------- | ------- | ----------- |
| `date`    | `Date`      | —       | —           |
| `min?`    | `DateInput` | —       | —           |
| `max?`    | `DateInput` | —       | —           |

**Returns**：`Date`

#### `isWithinRange`

```ts
isWithinRange(date: Date, start: Date | null, end: Date | null): boolean
```

Whether the date falls in the inclusive `[start, end]` range.

| Parameter | Type           | Default | Description |
| --------- | -------------- | ------- | ----------- |
| `date`    | `Date`         | —       | —           |
| `start`   | `Date \| null` | —       | —           |
| `end`     | `Date \| null` | —       | —           |

**Returns**：`boolean`

#### `buildMonthMatrix`

```ts
buildMonthMatrix(anchor: Date, firstDayOfWeek?: WeekStart): CalendarWeek[]
```

Build a fixed six-week month grid.

| Parameter         | Type        | Default | Description |
| ----------------- | ----------- | ------- | ----------- |
| `anchor`          | `Date`      | —       | —           |
| `firstDayOfWeek?` | `WeekStart` | `1`     | —           |

**Returns**：`CalendarWeek[]`
