import { expect, test, type Page } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test.use({ viewport: { width: 1440, height: 900 } });

const openCoverage = async (page: Page): Promise<string[]> => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?demo=coverage');
  await page.locator('#cal-main').waitFor();
  return errors;
};

test('日历覆盖 · 月/年快选与翻页', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const calendar = page.locator('#cal-main');

  await calendar.locator('.u-calendar__title-part').nth(0).click();
  const quick = calendar.locator('.u-calendar__quick');
  await expect(quick).toBeVisible();
  const yearTitle = await quick.locator('.u-calendar__quick-title').textContent();
  expect(yearTitle ?? '').toMatch(/\d{4}–\d{4}/);
  const firstYearCell = await quick.locator('.u-calendar__quick-cell').first().textContent();

  await quick.locator('.u-calendar__nav').nth(1).click();
  await expect(quick.locator('.u-calendar__quick-title')).not.toHaveText(yearTitle ?? '');
  await quick.locator('.u-calendar__nav').nth(0).click();
  await expect(quick.locator('.u-calendar__quick-title')).toHaveText(yearTitle ?? '');
  await quick.locator('.u-calendar__quick-cell').first().click();
  await expect(quick).toBeHidden();

  await calendar.locator('.u-calendar__title-part').nth(0).click();
  await expect(
    calendar.locator('.u-calendar__quick .u-calendar__quick-cell.is-selected'),
  ).toHaveText(firstYearCell ?? '');
  await calendar.locator('.u-calendar__title-part').nth(1).click();
  await expect(calendar.locator('.u-calendar__quick-title')).toBeVisible();
  const monthTitle = await calendar.locator('.u-calendar__quick-title').textContent();
  await calendar.locator('.u-calendar__quick .u-calendar__nav').nth(1).click();
  await expect(calendar.locator('.u-calendar__quick-title')).not.toHaveText(monthTitle ?? '');
  await calendar.locator('.u-calendar__quick .u-calendar__nav').nth(0).click();
  await expect(calendar.locator('.u-calendar__quick-title')).toHaveText(monthTitle ?? '');
  await calendar.locator('.u-calendar__quick-cell').nth(3).click();
  await expect(calendar.locator('.u-calendar__quick')).toBeHidden();

  await captureStep(page, testInfo, '01-quick-pickers', { selector: '#cal-main', kind: 'after' });
  expect(errors).toEqual([]);
});

test('日历覆盖 · 范围预览、完整范围与指针捕获异常', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const preview = page.locator('#cal-range-preview');
  await preview.locator('.u-calendar__day[data-date="2026-06-20"]').hover();
  await expect(preview.locator('.u-calendar__day[data-date="2026-06-16"]')).toHaveClass(
    /is-preview-range/,
  );
  await expect(preview.locator('.u-calendar__day[data-date="2026-06-20"]')).toHaveClass(
    /is-preview-end/,
  );
  await preview.locator('.u-calendar__day[data-date="2026-06-10"]').hover();
  await expect(preview.locator('.u-calendar__day[data-date="2026-06-12"]')).toHaveClass(
    /is-preview-range/,
  );
  await expect(preview.locator('.u-calendar__day[data-date="2026-06-10"]')).toHaveClass(
    /is-preview-start/,
  );

  const full = page.locator('#cal-range-full');
  await expect(full.locator('.u-calendar__day[data-date="2026-06-15"]')).toHaveClass(/is-in-range/);

  const grid = preview.locator('.u-calendar__grid');
  await grid.evaluate((element) => {
    Object.defineProperty(element, 'setPointerCapture', {
      configurable: true,
      value: () => {
        throw new Error('pointer capture unsupported');
      },
    });
  });
  await grid.dispatchEvent('pointerdown', {
    pointerType: 'touch',
    pointerId: 77,
    clientX: 200,
    clientY: 200,
  });
  await grid.dispatchEvent('pointerup', {
    pointerType: 'touch',
    pointerId: 77,
    clientX: 200,
    clientY: 200,
  });

  await captureStep(page, testInfo, '02-range-preview', {
    selector: '#cal-range-preview',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});

test('日历覆盖 · 范围选择各分支', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const range = page.locator('#cal-range-select');
  const output = page.locator('#cal-range-select-output');

  await range.locator('.u-calendar__day[data-date="2026-06-20"]').click();
  await expect(output).toHaveText('2026-06-15~2026-06-20');
  await range.locator('.u-calendar__day[data-date="2026-06-25"]').click();
  await expect(output).toHaveText('2026-06-25~none');
  await range.locator('.u-calendar__day[data-date="2026-06-10"]').click();
  await expect(output).toHaveText('2026-06-10~2026-06-25');

  await captureStep(page, testInfo, '03-range-select', {
    selector: '#cal-range-select',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});

test('日历覆盖 · 键盘全按键与外部选中翻月', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const calendar = page.locator('#cal-main');
  const focusedDate = async (): Promise<string | null> =>
    page.evaluate(() => document.activeElement?.getAttribute('data-date') ?? null);

  await calendar.locator('.u-calendar__grid [tabindex="0"]').focus();
  await page.keyboard.press('Home');
  await expect.poll(focusedDate).toBe('2026-06-15');
  await page.keyboard.press('End');
  await expect.poll(focusedDate).toBe('2026-06-21');
  await page.keyboard.press('PageDown');
  await expect.poll(focusedDate).toBe('2026-07-21');
  await page.keyboard.press('Shift+PageUp');
  await expect.poll(focusedDate).toBe('2025-07-21');
  await page.keyboard.press('PageUp');
  await expect.poll(focusedDate).toBe('2025-06-21');
  await page.keyboard.press('Shift+PageDown');
  await expect.poll(focusedDate).toBe('2026-06-21');
  await page.keyboard.press('x');
  await expect.poll(focusedDate).toBe('2026-06-21');

  const outside = calendar.locator('.u-calendar__day.is-outside').last();
  const outsideDate = await outside.getAttribute('data-date');
  await outside.click();
  await expect(calendar.locator(`[data-date="${outsideDate}"]`)).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(calendar.locator('[data-date="2026-07-15"]')).toHaveCount(1);

  await captureStep(page, testInfo, '04-keyboard', { selector: '#cal-main', kind: 'after' });
  expect(errors).toEqual([]);
});

test('日历覆盖 · 暴露方法、根元素与日期解析', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const calendar = page.locator('#cal-main');

  await page.locator('#cal-focus').click();
  await expect(calendar.locator('.u-calendar__day[data-date="2026-06-17"]')).toBeFocused();
  await page.locator('#cal-root').click();
  await expect(page.locator('#cal-root-output')).toHaveText('ok');
  await page.locator('#cal-select').click();
  await expect(calendar.locator('[data-date="2026-06-20"]')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('#cal-whitespace')).toBeVisible();
  await expect(page.locator('#cal-iso')).toBeVisible();

  await captureStep(page, testInfo, '05-expose-parse', { selector: '#cal-main', kind: 'focus' });
  expect(errors).toEqual([]);
});
