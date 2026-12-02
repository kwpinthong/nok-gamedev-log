import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Case paths have no base; strip the leading slash so they resolve under baseURL.
const rel = (p: string) => p.replace(/^\//, '');
const scrollWidth = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth);

test('PF-002_C2_desktop_header', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto(rel('/'));
  await expect(page.locator('header nav a')).toHaveText(['Projects', 'Devlog', 'Practice', 'Training', 'About'].map((t) => new RegExp(`^${t}`)));
  await expect(page.locator('#open-options')).toBeVisible();
  expect(await scrollWidth(page)).toBeLessThanOrEqual(1280);
});

test('PF-002_C3_mobile_header', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto(rel('/'));
  for (const a of await page.locator('header nav a').all()) await expect(a).toBeHidden();
  await expect(page.locator('header .logo')).toBeVisible();
  await expect(page.locator('#open-options')).toBeVisible();
  await expect(page.locator('button[aria-label="เปิดเมนู"]')).toBeVisible();
  expect(await scrollWidth(page)).toBeLessThanOrEqual(390);
});

test('PF-002_C4_mobile_menu', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto(rel('/'));
  const burger = page.locator('button[aria-label="เปิดเมนู"]');
  const links = page.locator('#mobile-menu a');
  for (const close of ['button', 'esc']) {
    await burger.click();
    await expect(links).toHaveCount(7);
    await expect(links).toHaveText(['Title', 'Devlog', 'Projects', 'Practice', 'Training', 'About', 'Options'].map((t) => new RegExp(`^${t}`)));
    await expect(links.last()).toHaveAttribute('href', /#options$/);
    await expect(links.first()).toBeVisible();
    if (close === 'button') await page.locator('#mobile-menu button[aria-label="ปิดเมนู"]').click();
    else await page.keyboard.press('Escape');
    await expect(links.first()).toBeHidden();
    await expect(burger).toBeFocused();
  }
});

test('PF-002_C5_theme_from_scheme', async ({ page }) => {
  for (const [scheme, theme, bg] of [
    ['dark', 'dark', 'rgb(19, 48, 107)'],
    ['light', 'light', 'rgb(243, 248, 255)'],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(rel('/'));
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('html')).toHaveAttribute('data-font', 'pixel');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(bg);
  }
});

test('PF-002_C6_font_stacks', async ({ page }) => {
  await page.goto(rel('/'));
  for (const [font, head] of [
    ['pixel', 'Silkscreen'],
    ['rounded', 'Mitr'],
    ['clean', 'Space Grotesk'],
  ]) {
    const v = await page.evaluate((f) => {
      document.documentElement.dataset.font = f;
      return getComputedStyle(document.documentElement).getPropertyValue('--font-head');
    }, font);
    expect(v.trim().startsWith(head)).toBe(true);
    expect(/Mitr|Anuphan/.test(v)).toBe(true);
  }
});

test('PF-002_C7_404', async ({ page }) => {
  const res = await page.goto(rel('/does-not-exist'));
  expect(res?.status()).toBe(404);
  await expect(page.getByText('GAME OVER')).toBeVisible();
  await page.getByRole('link', { name: /Back to title/ }).click();
  expect(new URL(page.url()).pathname).toBe('/nok-gamedev-log/');
});

test('PF-002_C8_axe', async ({ page }) => {
  for (const path of ['/', '/does-not-exist']) {
    await page.goto(rel(path));
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  }
});
