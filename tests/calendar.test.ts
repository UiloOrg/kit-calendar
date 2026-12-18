import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';

import { clampDate, endOfMonth, getDaysInMonth, isSameYear, parseDate } from '../src';
import UCalendar from '../src/UCalendar.vue';

enableAutoUnmount(afterEach);

const date = (year: number, month: number, day: number): Date => new Date(year, month - 1, day);

const mountCalendar = (props: Record<string, unknown> = {}) =>
  mount(UCalendar, {
    props: { modelValue: date(2026, 6, 15), ...props },
    attachTo: document.body,
  });

describe('UCalendar', () => {
  it('渲染 42 个日期格与七天表头', () => {
    const wrapper = mountCalendar();
    expect(wrapper.findAll('.u-calendar__day')).toHaveLength(42);
    expect(wrapper.findAll('.u-calendar__weekday')).toHaveLength(7);
    const selected = wrapper.find('[data-date="2026-06-15"]');
    expect(selected.attributes('aria-selected')).toBe('true');
  });

  it('点击日期发出 Date 类型的更新与 change', async () => {
    const wrapper = mountCalendar();
    await wrapper.find('[data-date="2026-06-20"]').trigger('click');
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Date;
    expect(value).toBeInstanceOf(Date);
    expect(value.getDate()).toBe(20);
    expect(wrapper.emitted('change')?.at(-1)?.[0]).toBeInstanceOf(Date);
  });

  it('范围模式两次点击输出 [start, end]', async () => {
    const wrapper = mountCalendar({ mode: 'range', modelValue: [date(2026, 6, 10), null] });
    await wrapper.find('[data-date="2026-06-20"]').trigger('click');
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as [Date, Date | null];
    expect(Array.isArray(value)).toBe(true);
    expect(value[0].getDate()).toBe(10);
    expect(value[1]?.getDate()).toBe(20);
  });

  it('方向键移动焦点', async () => {
    const wrapper = mountCalendar();
    await wrapper.find('.u-calendar__grid').trigger('keydown', { key: 'ArrowRight' });
    await nextTick();
    await nextTick();
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-06-16');
  });

  it('PageUp 切换月份并发出 panelChange', async () => {
    const wrapper = mountCalendar();
    await wrapper.find('.u-calendar__grid').trigger('keydown', { key: 'PageUp' });
    const value = wrapper.emitted('panelChange')?.at(-1)?.[0] as Date;
    expect(value.getMonth()).toBe(4);
    expect(value.getDate()).toBe(1);
  });

  it('disabledDate 禁用对应日期', () => {
    const wrapper = mountCalendar({
      disabledDate: (value: Date) => value.getDay() === 0,
    });
    expect(wrapper.find('[data-date="2026-06-14"]').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-date="2026-06-15"]').attributes('disabled')).toBeUndefined();
  });

  it('只读时点击不改变值', async () => {
    const wrapper = mountCalendar({ readOnly: true });
    await wrapper.find('[data-date="2026-06-20"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('受控月份展示指定月份', () => {
    const wrapper = mountCalendar({ month: date(2026, 3, 1) });
    const cell = wrapper.find('[data-date="2026-03-01"]');
    expect(cell.exists()).toBe(true);
    expect(cell.classes()).not.toContain('is-outside');
  });

  it('显示周序号', () => {
    const wrapper = mountCalendar({ showWeekNumbers: true });
    expect(wrapper.findAll('.u-calendar__week-number')).toHaveLength(6);
  });

  it('showToday 按钮选择今天', async () => {
    const wrapper = mountCalendar({ showToday: true, todayLabel: '今天' });
    const button = wrapper.find('.u-calendar__today');
    expect(button.text()).toBe('今天');
    await button.trigger('click');
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Date;
    const today = new Date();
    expect(value.getFullYear()).toBe(today.getFullYear());
    expect(value.getMonth()).toBe(today.getMonth());
    expect(value.getDate()).toBe(today.getDate());
  });

  it('点击月份标题展开月份快选并切换', async () => {
    const wrapper = mountCalendar();
    const parts = wrapper.findAll('.u-calendar__title-part');
    expect(parts).toHaveLength(2);
    await parts[1]?.trigger('click');
    const cells = wrapper.findAll('.u-calendar__quick-cell');
    expect(cells).toHaveLength(12);
    await cells[2]?.trigger('click');
    expect(wrapper.find('[data-date="2026-03-01"]').classes()).not.toContain('is-outside');
  });

  it('点击年份标题展开年份快选并切换', async () => {
    const wrapper = mountCalendar();
    await wrapper.findAll('.u-calendar__title-part')[0]?.trigger('click');
    const cells = wrapper.findAll('.u-calendar__quick-cell');
    expect(cells).toHaveLength(12);
    const year = Number(cells[0]?.text());
    await cells[0]?.trigger('click');
    expect(wrapper.find(`[data-date="${year}-06-01"]`).exists()).toBe(true);
  });

  it('范围模式悬停预览区间', async () => {
    const wrapper = mountCalendar({ mode: 'range', modelValue: [date(2026, 6, 10), null] });
    await wrapper
      .find('[data-date="2026-06-14"]')
      .trigger('pointerenter', { pointerType: 'mouse' });
    expect(wrapper.find('[data-date="2026-06-10"]').classes()).toContain('is-preview-start');
    expect(wrapper.find('[data-date="2026-06-12"]').classes()).toContain('is-preview-range');
    expect(wrapper.find('[data-date="2026-06-14"]').classes()).toContain('is-preview-end');
  });

  it('触屏左右滑动切换月份', async () => {
    const wrapper = mountCalendar();
    const grid = wrapper.find('.u-calendar__grid');
    grid.element.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 1,
        clientX: 300,
      }),
    );
    grid.element.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 1,
        clientX: 100,
      }),
    );
    const value = wrapper.emitted('panelChange')?.at(-1)?.[0] as Date;
    expect(value.getMonth()).toBe(6);
  });

  it('cell 插槽自定义日期格内容', () => {
    const wrapper = mount(UCalendar, {
      props: { modelValue: date(2026, 6, 15) },
      slots: {
        cell: (scope: { dayNumber: number }) =>
          h('span', { class: 'custom-cell' }, String(scope.dayNumber)),
      },
    });
    expect(wrapper.findAll('.custom-cell')).toHaveLength(42);
    expect(wrapper.find('[data-date="2026-06-15"] .custom-cell').text()).toBe('15');
  });

  it('支持任意周起始日', () => {
    const wrapper = mountCalendar({ firstDayOfWeek: 6 });
    expect(wrapper.findAll('.u-calendar__weekday')).toHaveLength(7);
    expect(wrapper.findAll('.u-calendar__day')[0]?.attributes('data-date')).toBe('2026-05-30');
  });

  it('暴露 selectDate 以编程选中日期', () => {
    const wrapper = mountCalendar();
    (wrapper.vm as unknown as { selectDate: (value: Date) => void }).selectDate(date(2026, 6, 20));
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Date;
    expect(value.getDate()).toBe(20);
  });

  it('快选头部的上下页按钮切换月份与年份页', async () => {
    const wrapper = mountCalendar();
    await wrapper.findAll('.u-calendar__title-part')[1]?.trigger('click');
    const monthNav = wrapper.findAll('.u-calendar__quick-header .u-calendar__nav');
    expect(monthNav).toHaveLength(2);
    await monthNav[0]?.trigger('click');
    let value = wrapper.emitted('panelChange')?.at(-1)?.[0] as Date;
    expect(value.getFullYear()).toBe(2025);
    await monthNav[1]?.trigger('click');
    value = wrapper.emitted('panelChange')?.at(-1)?.[0] as Date;
    expect(value.getFullYear()).toBe(2026);

    await wrapper.findAll('.u-calendar__title-part')[0]?.trigger('click');
    const yearNav = wrapper.findAll('.u-calendar__quick-header .u-calendar__nav');
    await yearNav[0]?.trigger('click');
    expect(wrapper.find('.u-calendar__quick-title').text()).toBe('2004–2015');
  });

  it('范围预览在指针离开网格后清除', async () => {
    const wrapper = mountCalendar({ mode: 'range', modelValue: [date(2026, 6, 10), null] });
    await wrapper
      .find('[data-date="2026-06-14"]')
      .trigger('pointerenter', { pointerType: 'mouse' });
    expect(wrapper.find('[data-date="2026-06-12"]').classes()).toContain('is-preview-range');
    await wrapper.find('.u-calendar__grid').trigger('pointerleave');
    expect(wrapper.find('[data-date="2026-06-12"]').classes()).not.toContain('is-preview-range');
  });

  it('触屏按下时指针捕获失败不抛错', () => {
    const wrapper = mountCalendar();
    const grid = wrapper.find('.u-calendar__grid').element as HTMLElement;
    const original = grid.setPointerCapture;
    grid.setPointerCapture = () => {
      throw new Error('unsupported');
    };
    expect(() => {
      grid.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'touch',
          pointerId: 1,
          clientX: 100,
        }),
      );
    }).not.toThrow();
    grid.setPointerCapture = original;
  });

  it('键盘 Home/End/PageDown、Enter 与 Space 选择日期', async () => {
    const wrapper = mountCalendar({
      mode: 'range',
      modelValue: [date(2026, 6, 10), date(2026, 6, 20)],
    });
    expect(wrapper.find('[data-date="2026-06-12"]').classes()).toContain('is-in-range');
    const grid = wrapper.find('.u-calendar__grid');

    await grid.trigger('keydown', { key: 'Home' });
    await nextTick();
    await nextTick();
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-06-08');

    await grid.trigger('keydown', { key: 'End' });
    await nextTick();
    await nextTick();
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-06-14');

    await grid.trigger('keydown', { key: 'PageDown' });
    await nextTick();
    await nextTick();
    expect(wrapper.find('[data-date="2026-07-14"]').exists()).toBe(true);

    const before = wrapper.emitted('update:modelValue')?.length ?? 0;
    await grid.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:modelValue')?.length).toBe(before + 1);
    await grid.trigger('keydown', { key: ' ' });
    expect(wrapper.emitted('update:modelValue')?.length).toBe(before + 2);
    await grid.trigger('keydown', { key: 'Unhandled' });
    expect(wrapper.emitted('update:modelValue')?.length).toBe(before + 2);
  });

  it('外部值变化同步焦点与展示月份', async () => {
    const wrapper = mountCalendar({ modelValue: date(2026, 6, 15) });
    await wrapper.setProps({ modelValue: date(2026, 8, 10) });
    await nextTick();
    expect(wrapper.find('[data-date="2026-08-10"]').attributes('aria-selected')).toBe('true');
    await wrapper.setProps({ modelValue: null });
    await nextTick();
    expect(wrapper.find('[data-date="2026-08-10"]').attributes('aria-selected')).toBe('false');
  });

  it('暴露 focus 与 root，今日按钮无文案时显示圆点', () => {
    const wrapper = mountCalendar({ showToday: true });
    expect(wrapper.find('.u-calendar__today-dot').exists()).toBe(true);
    const exposed = wrapper.vm as unknown as { root: HTMLElement | null; focus: () => void };
    expect(exposed.root).toBe(wrapper.find('.u-calendar').element);
    exposed.focus();
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-06-15');
  });
});

describe('date-utils', () => {
  it('计算月末、月天数与同年判断', () => {
    expect(endOfMonth(date(2026, 2, 10))).toEqual(date(2026, 2, 28));
    expect(getDaysInMonth(date(2024, 2, 1))).toBe(29);
    expect(isSameYear(date(2026, 1, 1), date(2026, 12, 31))).toBe(true);
    expect(isSameYear(date(2025, 1, 1), date(2026, 1, 1))).toBe(false);
    expect(isSameYear(null, date(2026, 1, 1))).toBe(false);
  });

  it('parseDate 支持日期字符串、空白与非日期格式', () => {
    expect(parseDate('')).toBeNull();
    expect(parseDate('   ')).toBeNull();
    const local = parseDate('2026-06-15');
    expect(local?.getFullYear()).toBe(2026);
    expect(local?.getMonth()).toBe(5);
    expect(local?.getDate()).toBe(15);
    const parsed = parseDate('2026/06/15');
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(5);
    expect(parseDate('not-a-date')).toBeNull();
  });

  it('clampDate 收敛到上下界', () => {
    const lower = date(2026, 6, 10);
    const upper = date(2026, 6, 20);
    expect(clampDate(date(2026, 6, 5), lower, upper)).toEqual(lower);
    expect(clampDate(date(2026, 6, 25), lower, upper)).toEqual(upper);
    expect(clampDate(date(2026, 6, 15), lower, upper)).toEqual(date(2026, 6, 15));
    expect(clampDate(date(2026, 6, 15))).toEqual(date(2026, 6, 15));
  });
});
