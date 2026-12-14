<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UCalendar 日历

[English](https://github.com/UiloOrg/kit-calendar/blob/main/README.md) | 简体中文

> 自动生成，请修改组件 `<script>` 块的 TSDoc、`src/i18n/*.json` 文案或 `package.json` 的 `uilo` 后运行 `pnpm docs:gen`。

单月日期面板，支持单选与范围选择、最小/最大日期、禁用规则、周序号、日期格插槽与完整键盘操作。

- 分类：表单
- 起始版本：0.1.0
- 仓库：[UiloOrg/kit-calendar](https://github.com/UiloOrg/kit-calendar)
- 文档：[uiloorg.github.io/kit/zh-CN/components/calendar](https://uiloorg.github.io/kit/zh-CN/components/calendar)

## 安装

```bash
pnpm add @uilo/kit-calendar
```

## 使用

```ts
import { UCalendar } from '@uilo/kit-calendar';
```

## 示例

### 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date());
</script>

<template>
  <div class="demo">
    <UCalendar v-model="value" show-today today-label="今天" label="日期" />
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

### 范围选择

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
```

### 可选区间与禁用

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
      label="工作日"
    />
    <p class="demo__hint">仅 2026 年且仅工作日可选，其余日期禁用。</p>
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

### 只读与禁用

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UCalendar } from '@uilo/kit-calendar';

const value = ref<Date | null>(new Date(2026, 5, 15));
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">只读</h3>
      <UCalendar v-model="value" read-only label="只读" />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">禁用</h3>
      <UCalendar :model-value="value" disabled label="禁用" />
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

### 受控月份与事件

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
      label="受控月份"
      @change="onChange"
      @panel-change="onPanelChange"
    />
    <ul class="demo__log">
      <li v-for="(item, index) in events" :key="index">{{ item }}</li>
    </ul>
    <p class="demo__hint">月份由父级通过 panelChange 更新，change 与 panelChange 都会写入日志。</p>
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

### 自定义日期格

```vue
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
```

## API

### 属性

| 属性               | 类型                              | 默认值     | 说明                                                |
| ------------------ | --------------------------------- | ---------- | --------------------------------------------------- |
| `modelValue?`      | `CalendarModelValue`              | `null`     | 双向绑定值；范围模式为 `[start, end]`。             |
| `mode?`            | `CalendarMode`                    | `'single'` | 选择模式。                                          |
| `month?`           | `Date \| string \| null`          | `—`        | 受控展示月份；传入时由父级响应 `panelChange` 更新。 |
| `min?`             | `Date \| string \| null`          | `—`        | 可选最早日期。                                      |
| `max?`             | `Date \| string \| null`          | `—`        | 可选最晚日期。                                      |
| `disabledDate?`    | `(date: Date) => boolean`         | `—`        | 自定义禁用规则。                                    |
| `firstDayOfWeek?`  | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1`        | 周起始日，0 为周日、1 为周一，依次到 6 为周六。     |
| `showWeekNumbers?` | `boolean`                         | `false`    | 是否显示 ISO 周序号。                               |
| `showToday?`       | `boolean`                         | `false`    | 是否显示“回到今天”按钮。                            |
| `todayLabel?`      | `string`                          | `''`       | 今天按钮的可访问名称与文案；为空时只显示图标。      |
| `disabled?`        | `boolean`                         | `false`    | 是否禁用整个面板。                                  |
| `readOnly?`        | `boolean`                         | `false`    | 只读，可聚焦但不可改值。                            |
| `label?`           | `string`                          | `''`       | 可访问名称。                                        |
| `ariaLabel?`       | `string`                          | `''`       | 直接指定可访问名称。                                |
| `ariaLabelledby?`  | `string`                          | `''`       | 关联可见标签的 id。                                 |
| `ariaDescribedby?` | `string`                          | `''`       | 关联提示文本的 id。                                 |

### 事件

| 事件                | 参数                     | 说明           |
| ------------------- | ------------------------ | -------------- |
| `update:modelValue` | `[value: CalendarValue]` | 绑定值变化。   |
| `change`            | `[value: CalendarValue]` | 值确认变化。   |
| `panelChange`       | `[month: Date]`          | 展示月份变化。 |

### 实例方法

| 方法         | 类型                             | 说明                 |
| ------------ | -------------------------------- | -------------------- |
| `root`       | `HTMLElement \| null`            | 根元素。             |
| `focus`      | `() => void`                     | 聚焦当天或选中日期。 |
| `prevMonth`  | `() => void`                     | 切换到上一个月。     |
| `nextMonth`  | `() => void`                     | 切换到下一个月。     |
| `goMonth`    | `(amount: number) => void`       | 按月份偏移切换。     |
| `selectDate` | `(date: Date \| string) => void` | 以编程方式选中日期。 |

### 插槽

| 插槽   | 参数 | 说明                                   |
| ------ | ---- | -------------------------------------- |
| `cell` | —    | 自定义日期格内容；不传时显示日期数字。 |

### 类型定义

#### `CalendarModelValue`

日历双向绑定值：单值为日期，范围值为 `[start, end]`。

```ts
Date | string | null | [Date | string | null, Date | string | null];
```

#### `CalendarMode`

日历选择模式。

```ts
'single' | 'range';
```

#### `CalendarValue`

日历事件值；范围模式输出 `[start, end]`。

```ts
Date | [Date, Date | null] | null;
```

#### `CalendarCellSlotProps`

日期格插槽作用域。

| 字段         | 类型      | 默认值 | 说明                             |
| ------------ | --------- | ------ | -------------------------------- |
| `date`       | `Date`    | `—`    | 该格日期。                       |
| `dayNumber`  | `number`  | `—`    | 日期数字。                       |
| `inMonth`    | `boolean` | `—`    | 是否属于当前展示月份。           |
| `selected`   | `boolean` | `—`    | 是否为选中日期。                 |
| `disabled`   | `boolean` | `—`    | 是否禁用。                       |
| `today`      | `boolean` | `—`    | 是否为今天。                     |
| `inRange`    | `boolean` | `—`    | 是否落在已选范围内（范围模式）。 |
| `rangeStart` | `boolean` | `—`    | 是否为范围起点。                 |
| `rangeEnd`   | `boolean` | `—`    | 是否为范围终点。                 |

#### `DateInput`

日期输入：`Date`、ISO/日期字符串或空值。

```ts
Date | string | null | undefined;
```

#### `WeekStart`

周起始日：0 为周日、1 为周一，依次到 6 为周六。

```ts
0 | 1 | 2 | 3 | 4 | 5 | 6;
```

#### `CalendarDay`

面板网格中的一天。

| 字段      | 类型      | 默认值 | 说明                   |
| --------- | --------- | ------ | ---------------------- |
| `date`    | `Date`    | `—`    | 该天零点时间。         |
| `inMonth` | `boolean` | `—`    | 是否属于当前展示月份。 |

#### `CalendarWeek`

面板网格中的一周。

| 字段         | 类型            | 默认值 | 说明                 |
| ------------ | --------------- | ------ | -------------------- |
| `key`        | `string`        | `—`    | 周键，稳定用于渲染。 |
| `weekNumber` | `number`        | `—`    | ISO 周序号。         |
| `days`       | `CalendarDay[]` | `—`    | 一周七天。           |

### 函数

#### `startOfDay`

```ts
startOfDay(date: Date): Date
```

复制为当天零点（本地时间）。

| 参数   | 类型   | 默认值 | 说明     |
| ------ | ------ | ------ | -------- |
| `date` | `Date` | —      | 源日期。 |

**返回值**：`Date` — 新的当天零点日期。

#### `addDays`

```ts
addDays(date: Date, amount: number): Date
```

当天零点之后的天数偏移。

| 参数     | 类型     | 默认值 | 说明             |
| -------- | -------- | ------ | ---------------- |
| `date`   | `Date`   | —      | 源日期。         |
| `amount` | `number` | —      | 天数，可为负数。 |

**返回值**：`Date` — 新的日期。

#### `addMonths`

```ts
addMonths(date: Date, amount: number): Date
```

月份偏移，日期越界时收敛到目标月最后一天。

| 参数     | 类型     | 默认值 | 说明               |
| -------- | -------- | ------ | ------------------ |
| `date`   | `Date`   | —      | 源日期。           |
| `amount` | `number` | —      | 月份数，可为负数。 |

**返回值**：`Date` — 新的日期。

#### `addYears`

```ts
addYears(date: Date, amount: number): Date
```

年份偏移，2 月 29 日收敛到 2 月 28 日。

| 参数     | 类型     | 默认值 | 说明               |
| -------- | -------- | ------ | ------------------ |
| `date`   | `Date`   | —      | 源日期。           |
| `amount` | `number` | —      | 年份数，可为负数。 |

**返回值**：`Date` — 新的日期。

#### `startOfMonth`

```ts
startOfMonth(date: Date): Date
```

当月第一天零点。

| 参数   | 类型   | 默认值 | 说明     |
| ------ | ------ | ------ | -------- |
| `date` | `Date` | —      | 源日期。 |

**返回值**：`Date` — 当月第一天。

#### `endOfMonth`

```ts
endOfMonth(date: Date): Date
```

当月最后一天零点。

| 参数   | 类型   | 默认值 | 说明     |
| ------ | ------ | ------ | -------- |
| `date` | `Date` | —      | 源日期。 |

**返回值**：`Date` — 当月最后一天。

#### `getDaysInMonth`

```ts
getDaysInMonth(date: Date): number
```

当月天数。

| 参数   | 类型   | 默认值 | 说明     |
| ------ | ------ | ------ | -------- |
| `date` | `Date` | —      | 源日期。 |

**返回值**：`number` — 天数。

#### `startOfWeek`

```ts
startOfWeek(date: Date, firstDayOfWeek?: WeekStart): Date
```

指定周起始日的当周第一天。

| 参数              | 类型        | 默认值 | 说明                                            |
| ----------------- | ----------- | ------ | ----------------------------------------------- |
| `date`            | `Date`      | —      | 源日期。                                        |
| `firstDayOfWeek?` | `WeekStart` | `1`    | 周起始日，0 为周日、1 为周一，依次到 6 为周六。 |

**返回值**：`Date` — 当周第一天。

#### `isSameDay`

```ts
isSameDay(left: Date | null, right: Date | null): boolean
```

是否同一天（仅比较年月日）。

| 参数    | 类型           | 默认值 | 说明 |
| ------- | -------------- | ------ | ---- |
| `left`  | `Date \| null` | —      | —    |
| `right` | `Date \| null` | —      | —    |

**返回值**：`boolean`

#### `isSameMonth`

```ts
isSameMonth(left: Date | null, right: Date | null): boolean
```

是否同年同月。

| 参数    | 类型           | 默认值 | 说明 |
| ------- | -------------- | ------ | ---- |
| `left`  | `Date \| null` | —      | —    |
| `right` | `Date \| null` | —      | —    |

**返回值**：`boolean`

#### `isSameYear`

```ts
isSameYear(left: Date | null, right: Date | null): boolean
```

是否同年。

| 参数    | 类型           | 默认值 | 说明 |
| ------- | -------------- | ------ | ---- |
| `left`  | `Date \| null` | —      | —    |
| `right` | `Date \| null` | —      | —    |

**返回值**：`boolean`

#### `parseDate`

```ts
parseDate(value: DateInput): Date | null
```

解析日期输入为本地 `Date`；日期字符串按本地时区解析，避免 UTC 偏移。

| 参数    | 类型        | 默认值 | 说明       |
| ------- | ----------- | ------ | ---------- |
| `value` | `DateInput` | —      | 日期输入。 |

**返回值**：`Date | null` — 合法日期或 `null`。

#### `getWeekNumber`

```ts
getWeekNumber(date: Date): number
```

ISO 周序号（1–53）。

| 参数   | 类型   | 默认值 | 说明     |
| ------ | ------ | ------ | -------- |
| `date` | `Date` | —      | 源日期。 |

**返回值**：`number` — 周序号。

#### `formatDate`

```ts
formatDate(date: Date | null | undefined, pattern?: string): string
```

按模式格式化日期；支持 `yyyy`、`MM`、`dd`、`HH`、`mm`、`ss`、`Q` 标记。

| 参数       | 类型                        | 默认值         | 说明                          |
| ---------- | --------------------------- | -------------- | ----------------------------- |
| `date`     | `Date \| null \| undefined` | —              | 日期；空值返回空字符串。      |
| `pattern?` | `string`                    | `'yyyy-MM-dd'` | 格式模板，默认 `yyyy-MM-dd`。 |

**返回值**：`string` — 格式化文本。

#### `clampDate`

```ts
clampDate(date: Date, min?: DateInput, max?: DateInput): Date
```

把日期收敛到 `[min, max]` 区间。

| 参数   | 类型        | 默认值 | 说明         |
| ------ | ----------- | ------ | ------------ |
| `date` | `Date`      | —      | 源日期。     |
| `min?` | `DateInput` | —      | 下界，可空。 |
| `max?` | `DateInput` | —      | 上界，可空。 |

**返回值**：`Date` — 收敛后的新日期。

#### `isWithinRange`

```ts
isWithinRange(date: Date, start: Date | null, end: Date | null): boolean
```

是否落在闭区间 `[start, end]`。

| 参数    | 类型           | 默认值 | 说明 |
| ------- | -------------- | ------ | ---- |
| `date`  | `Date`         | —      | —    |
| `start` | `Date \| null` | —      | —    |
| `end`   | `Date \| null` | —      | —    |

**返回值**：`boolean`

#### `buildMonthMatrix`

```ts
buildMonthMatrix(anchor: Date, firstDayOfWeek?: WeekStart): CalendarWeek[]
```

构建固定 6 周的月份网格。

| 参数              | 类型        | 默认值 | 说明                                            |
| ----------------- | ----------- | ------ | ----------------------------------------------- |
| `anchor`          | `Date`      | —      | 参照日期，取所在月份。                          |
| `firstDayOfWeek?` | `WeekStart` | `1`    | 周起始日，0 为周日、1 为周一，依次到 6 为周六。 |

**返回值**：`CalendarWeek[]` — 六周数据。
