import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const items = '[data-test=post-item]';
const clip = (page: import('@playwright/test').Page) => page.evaluate(async () => (await navigator.clipboard.readText()).replace(/\r\n/g, '\n')); // Windows clipboard turns \n into \r\n

test('PF-007_C3_load_more', { tag: '@fixture-devlog23' }, async ({ page }) => {
  await page.goto('devlog');
  await expect(page.locator(items)).toHaveCount(10);
  const more = page.getByRole('button', { name: 'Load more' });
  await more.click();
  await expect(page.locator(items)).toHaveCount(20);
  await more.click();
  await expect(page.locator(items)).toHaveCount(23);
  await expect(more).toHaveCount(0);
});

test('PF-007_C4_filter_url', { tag: '@fixture-devlog3' }, async ({ page }) => {
  await page.goto('devlog');
  await page.getByRole('button', { name: 'bug', exact: true }).click();
  await expect(page).toHaveURL(/tag=bug/);
  await expect(page.locator(items)).toHaveCount(2);
  await page.locator('#q').fill('seq');
  await expect(page.locator(items)).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#q')).toHaveValue('seq');
  await expect(page.locator(items)).toHaveCount(1);
  await expect(page.locator('[data-test=quest-progress] [data-round="1"] [data-count]')).toHaveText('2');
  await expect(page.locator('[data-test=quest-progress] [data-round="2"] [data-count]')).toHaveText('1');
});

test('PF-007_C5_no_match_clear', { tag: '@fixture-devlog3' }, async ({ page }) => {
  await page.goto('devlog?round=2&tag=test');
  await expect(page.locator('[data-test=no-match]')).toBeVisible();
  await page.locator('[data-test=no-match]').getByText('ล้างตัวกรอง').click();
  await expect(page).toHaveURL(/\/nok-gamedev-log\/devlog\/?$/);
  expect(new URL(page.url()).search).toBe('');
  await expect(page.locator(items)).toHaveCount(3);
});

test('PF-007_C6_post_detail', { tag: '@fixture-postdetail' }, async ({ page }) => {
  await page.goto('devlog/p1');
  await expect(page.locator('[data-test=problem]')).toBeVisible();
  await expect(page.locator('[data-test=fix]')).toHaveCount(0);
  await expect(page.locator('[data-test=in-training]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Try the build' })).toHaveCount(0);
  await expect(page.locator('[data-test=reading]')).toContainText('1');
  await page.goto('devlog/p2');
  await expect(page.locator('[data-test=in-training]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Try the build' })).toHaveAttribute('href', '/nok-gamedev-log/play/demo');
  expect(existsSync(resolve('dist/devlog/p3'))).toBe(false);
});

test('PF-007_C7_copy', { tag: '@fixture-postdetail' }, async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.clock.install();
  await page.goto('devlog/p2');
  await page.getByRole('button', { name: 'Copy', exact: true }).click();
  expect(await clip(page)).toBe('const answer = 42;\nconsole.log(answer);');
  await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.getByRole('button', { name: 'Copy', exact: true })).toBeVisible();
});

test('PF-007_C8_prev_next', { tag: '@fixture-devlog3' }, async ({ page }) => {
  await page.goto('devlog/c');
  await expect(page.locator('[data-test=prev]')).toContainText('ยังไม่มี');
  await expect(page.locator('[data-test=next] a')).toHaveAttribute('href', /\/devlog\/b$/);
  await page.goto('devlog/a');
  await expect(page.locator('[data-test=next]')).toContainText('ยังไม่มี');
  await expect(page.locator('[data-test=prev] a')).toHaveAttribute('href', /\/devlog\/b$/);
});

test('PF-007_C9_journey', { tag: '@fixture-devlog3' }, async ({ page }, info) => {
  await page.goto('');
  if (info.project.name === 'desktop') {
    await page.getByRole('navigation', { name: 'เมนูบนสุด' }).getByRole('link', { name: /Devlog/ }).click();
    await page.locator('#q').fill('seq');
    await page.locator(`${items} a`).first().click();
    await expect(page).toHaveURL(/\/devlog\/a\/?$/);
    await page.getByRole('navigation', { name: 'breadcrumb' }).getByRole('link', { name: 'Devlog' }).click();
    await expect(page).toHaveURL(/\/nok-gamedev-log\/devlog\/?$/);
    await expect(page.locator(items)).toHaveCount(3);
  } else {
    await page.getByRole('button', { name: 'เปิดเมนู' }).click();
    await page.getByRole('navigation', { name: 'เมนูมือถือ' }).getByRole('link', { name: /Devlog/ }).click();
    await page.locator(`${items} a`).first().click();
    await expect(page).toHaveURL(/\/devlog\/a\/?$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
