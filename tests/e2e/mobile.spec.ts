import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
});

const openCalendar = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    document.documentElement.setAttribute('data-uilo-touch', '');
  });
  await page.goto('/');
  await page.locator('.u-calendar').first().waitFor();
};

test('移动端 · 无横向溢出', async ({ page }, testInfo) => {
  await openCalendar(page);
  const overflow = await page.evaluate(() => {
    const calendar = document.querySelector<HTMLElement>('.u-calendar');
    const root = document.scrollingElement ?? document.body;
    return {
      calendar: calendar ? calendar.scrollWidth - calendar.clientWidth : 0,
      page: root.scrollWidth - root.clientWidth,
    };
  });
  expect(overflow.calendar).toBeLessThanOrEqual(1);
  expect(overflow.page).toBeLessThanOrEqual(1);
  await captureStep(page, testInfo, '01-layout', { selector: '.u-calendar', kind: 'after' });
});

test('移动端 · 日期格 ≥44×44', async ({ page }, testInfo) => {
  await openCalendar(page);
  const tooSmall = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.u-calendar__day')]
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width < 43.5 || rect.height < 43.5)
      .map((rect) => ({ width: Math.round(rect.width), height: Math.round(rect.height) })),
  );
  expect(tooSmall).toEqual([]);
  await captureStep(page, testInfo, '02-touch', { selector: '.u-calendar', kind: 'focus' });
});

test('移动端 · 左右滑动切换月份', async ({ page }, testInfo) => {
  await openCalendar(page);
  const grid = page.locator('.u-calendar__grid').first();
  const before = await page
    .locator('.u-calendar__week .u-calendar__day')
    .first()
    .getAttribute('data-date');
  await grid.dispatchEvent('pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 320 });
  await grid.dispatchEvent('pointerup', { pointerType: 'touch', pointerId: 1, clientX: 60 });
  await expect
    .poll(async () =>
      page.locator('.u-calendar__week .u-calendar__day').first().getAttribute('data-date'),
    )
    .not.toBe(before);
  await captureStep(page, testInfo, '04-swipe', { selector: '.u-calendar', kind: 'after' });
});

test('移动端 · 点击日期选中', async ({ page }, testInfo) => {
  await openCalendar(page);
  const cell = page.locator('.u-calendar__day').nth(20);
  await cell.click();
  await expect(cell).toHaveAttribute('aria-selected', 'true');
  await captureStep(page, testInfo, '03-selected', { selector: '.u-calendar', kind: 'after' });
});
