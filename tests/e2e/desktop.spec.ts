import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test.use({ viewport: { width: 1440, height: 900 } });

test('桌面端 · 键盘导航与选中', async ({ page }, testInfo) => {
  await page.goto('/');
  const grid = page.locator('.u-calendar__grid').first();
  await grid.waitFor();

  const focused = grid.locator('[tabindex="0"]');
  await focused.focus();
  const start = await focused.getAttribute('data-date');

  await page.keyboard.press('ArrowRight');
  const moved = await page.evaluate(() => document.activeElement?.getAttribute('data-date'));
  expect(moved).not.toBe(start);

  await page.keyboard.press('Enter');
  await expect(page.locator('.u-calendar__day[aria-selected="true"]')).toHaveCount(1);
  await captureStep(page, testInfo, '01-keyboard', { selector: '.u-calendar', kind: 'after' });
});

test('桌面端 · 月/年快选与今天', async ({ page }, testInfo) => {
  await page.goto('/');
  const calendar = page.locator('.u-calendar').first();
  await calendar.waitFor();

  await calendar.locator('.u-calendar__title-part').nth(1).click();
  await expect(calendar.locator('.u-calendar__quick-cell')).toHaveCount(12);
  await calendar.locator('.u-calendar__quick-cell').nth(2).click();

  await calendar.locator('.u-calendar__today').click();
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`;
  await expect(calendar.locator(`[data-date="${key}"]`)).toHaveAttribute('aria-selected', 'true');
  await captureStep(page, testInfo, '03-quick-switch', { selector: '.u-calendar', kind: 'after' });
});

test('桌面端 · 页面与面板无横向溢出', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.locator('.u-calendar').first().waitFor();
  const overflow = await page.evaluate(() => {
    const root = document.scrollingElement ?? document.body;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
  await captureStep(page, testInfo, '02-layout', { selector: '.u-calendar', kind: 'focus' });
});
