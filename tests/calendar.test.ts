import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';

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
    (wrapper.vm as unknown as { selectDate: (value: Date) => void }).selectDate(
      date(2026, 6, 20),
    );
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Date;
    expect(value.getDate()).toBe(20);
  });
});
