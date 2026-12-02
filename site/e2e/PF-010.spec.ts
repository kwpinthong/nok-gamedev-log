import { test, expect, type Page } from '@playwright/test';

const clip = (page: Page) => page.evaluate(async () => (await navigator.clipboard.readText()).replace(/\r\n/g, '\n')); // Windows clipboard turns \n into \r\n
const row = (page: Page, id: string) => page.locator(`[data-test=ex-row][data-id=${id}]`);

test('PF-010_C4_list', { tag: '@fixture-dojo' }, async ({ page }) => {
  await page.goto('practice');
  await expect(page.locator('[data-test=stat-passed]')).toContainText('ผ่านแล้ว 0 / 3');
  await expect(row(page, 'R1_01')).toHaveAttribute('data-status', 'in_progress');
  await expect(row(page, 'R1_02')).toHaveAttribute('data-status', 'todo');
  const locked = row(page, 'R2_01');
  await expect(locked).toHaveAttribute('data-status', 'locked');
  await expect(locked).toHaveAttribute('aria-disabled', 'true');
  expect(await locked.evaluate((e) => e.tagName)).not.toBe('A');
  await expect(page.locator('[data-test=today]')).toContainText('R1_01');
  await expect(page.locator('[data-test=stat-streak]')).toContainText('ทำติดกัน');
  await page.getByRole('group', { name: 'กรองแบบฝึก' }).getByRole('button', { name: 'R2', exact: true }).click();
  await expect(page.locator('[data-test=ex-row]:visible')).toHaveCount(1);
});

test('PF-010_C5_locked_direct', { tag: '@fixture-dojo' }, async ({ page }) => {
  await page.goto('practice/R2_01');
  await expect(page.locator('[data-test=locked]')).toBeVisible();
  await expect(page.getByRole('link', { name: /กลับ/ })).toHaveAttribute('href', /\/practice\/?$/);
  await expect(page.getByText('FIXTURE-LOCKED-BRIEF')).toHaveCount(0);
});

test('PF-010_C6_hints', { tag: '@fixture-dojo' }, async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.goto('practice/R1_01');
  await page.getByRole('tab', { name: 'Hints' }).click();
  const next = page.getByRole('button', { name: 'เปิด hint ถัดไป' });
  await next.click();
  await next.click();
  await page.reload();
  await page.getByRole('tab', { name: 'Hints' }).click();
  await expect(page.locator('[data-test=hint]')).toHaveCount(2);
  await expect(page.getByText('FIXTURE-HINT-2')).toBeVisible();
  await expect(page.getByText('FIXTURE-HINT-3')).toHaveCount(0);
  await expect(page.locator('[data-test=hint-locked]')).toHaveCount(1);
  await next.click();
  await expect(page.locator('[data-test=hint]')).toHaveCount(3);
  await expect(next).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('nq.dojo.hints.v1', '{x'));
  await page.reload();
  await page.getByRole('tab', { name: 'Hints' }).click();
  await expect(page.locator('[data-test=hint]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('PF-010_C7_clear_copy', { tag: '@fixture-dojoclear' }, async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('practice/R1_01');
  await expect(page.locator('[data-test=quest-clear]')).toBeVisible();
  await page.getByRole('button', { name: /Copy prompt/ }).click();
  expect(await clip(page)).toContain('Damage formula');
  await page.getByRole('button', { name: /Copy คำสั่ง/ }).click();
  expect(await clip(page)).toBe('dotnet test dojo --filter "FullyQualifiedName~R1_01Tests"');
  await page.getByRole('button', { name: /Copy post template/ }).click();
  expect(await clip(page)).toContain('tags: [dojo]');
});

test('PF-010_C8_empty', { tag: '@fixture-empty' }, async ({ page }) => {
  await page.goto('practice');
  await expect(page.getByText('ยังไม่มีแบบฝึก')).toBeVisible();
  await expect(page.locator('[data-test=today]')).toHaveCount(0);
  await expect(page.locator('textarea')).toHaveCount(0);
});

test('PF-010_C8_no_textarea_detail', { tag: '@fixture-dojo' }, async ({ page }) => {
  for (const id of ['R1_01', 'R1_02', 'R2_01']) {
    await page.goto(`practice/${id}`);
    await expect(page.locator('textarea')).toHaveCount(0);
  }
});

test('PF-010_C9_journey', async ({ page }, info) => {
  await page.goto('');
  if (info.project.name === 'desktop') {
    await page.locator('header nav').getByRole('link', { name: /^Practice/ }).click();
    await page.locator('[data-test=today] a').click();
    await expect(page).toHaveURL(/\/practice\/R1_01\/?$/);
    await page.getByRole('tab', { name: 'Hints' }).click();
    await page.getByRole('button', { name: 'เปิด hint ถัดไป' }).click();
    await expect(page.locator('[data-test=hint]').first()).toBeVisible();
  } else {
    await page.locator('button[aria-label="เปิดเมนู"]').click();
    await page.locator('#mobile-menu').getByRole('link', { name: /^Practice/ }).click();
    await expect(page).toHaveURL(/\/practice\/?$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
