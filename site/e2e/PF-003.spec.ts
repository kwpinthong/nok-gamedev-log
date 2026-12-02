import { test, expect, type Page } from '@playwright/test';

const rel = (p: string) => p.replace(/^\//, '');
const KEY = 'nq.settings.v1';
const html = (page: Page, attr: string) => page.evaluate((a) => document.documentElement.dataset[a], attr);
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Options' });
const group = (page: Page, name: string) => dialog(page).getByRole('group', { name });
const seed = (page: Page, s: object) =>
  page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(s)]);

async function openOptions(page: Page) {
  await page.goto(rel('/'));
  await page.locator('#open-options').click();
  await expect(dialog(page)).toBeVisible();
}

test('PF-003_C4_save_and_reload', async ({ page }) => {
  await openOptions(page);
  await group(page, 'Theme').getByRole('button', { name: 'Light' }).click();
  await group(page, 'Font').getByRole('button', { name: 'Rounded' }).click();
  await group(page, 'Size').getByRole('button', { name: 'L', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Save & close' }).click();
  await page.reload();
  expect(await html(page, 'theme')).toBe('light');
  expect(await html(page, 'font')).toBe('rounded');
  expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).fontFamily)).toContain('Mitr');
  expect(await page.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('18px');
});

test('PF-003_C5_theme_before_paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await seed(page, { theme: 'Dark', font: 'Pixel', size: 'M', motion: 'Auto' });
  await page.addInitScript(() =>
    document.addEventListener('DOMContentLoaded', () => ((window as any).__t = document.documentElement.dataset.theme)),
  );
  await page.goto(rel('/'));
  expect(await page.evaluate(() => (window as any).__t)).toBe('dark');
});

test('PF-003_C6_esc_discards_preview_live', async ({ page }) => {
  await openOptions(page);
  await group(page, 'Font').getByRole('button', { name: 'Clean' }).click();
  expect(await page.locator('[data-test=font-preview]').evaluate((e) => getComputedStyle(e).fontFamily)).toContain(
    'Space Grotesk',
  );
  expect(await html(page, 'font')).toBe('pixel');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  expect(await html(page, 'font')).toBe('pixel');
  await page.reload();
  expect(await html(page, 'font')).toBe('pixel');
});

test('PF-003_C7_reset', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await seed(page, { theme: 'Light', font: 'Clean', size: 'S', motion: 'Auto' });
  await openOptions(page);
  await dialog(page).getByRole('button', { name: 'Reset' }).click();
  await dialog(page).getByRole('button', { name: 'Save & close' }).click();
  expect(await html(page, 'theme')).toBe('dark');
  expect(await html(page, 'font')).toBe('pixel');
  expect(await html(page, 'size')).toBe('m');
});

test('PF-003_C8_keyboard_trap_and_focus_return', async ({ page }) => {
  await page.goto(rel('/'));
  for (let i = 0; i < 30 && !(await page.evaluate(() => document.activeElement?.id === 'open-options')); i++) {
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog[aria-label="Options"]'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('open-options');
});

test('PF-003_C9_motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(rel('/'));
  const anim = () => page.locator('[data-test=bird]').evaluate((e) => getComputedStyle(e).animationName);
  expect(await html(page, 'motion')).toBe('off');
  expect(await anim()).toBe('none');
  await page.locator('#open-options').click();
  await group(page, 'Motion').getByRole('button', { name: 'On' }).click();
  await dialog(page).getByRole('button', { name: 'Save & close' }).click();
  expect(await html(page, 'motion')).toBe('on');
  expect(await anim()).not.toBe('none');
});

test('PF-003_C10_mobile_journey', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile journey');
  await page.goto(rel('/'));
  await page.locator('#open-menu').click();
  await page.locator('#mobile-menu').getByRole('link', { name: /Options/ }).click();
  await expect(dialog(page)).toBeVisible();
  await group(page, 'Theme').getByRole('button', { name: 'Dark' }).click();
  await dialog(page).getByRole('button', { name: 'Save & close' }).click();
  await expect(dialog(page)).toBeHidden();
  expect(await html(page, 'theme')).toBe('dark');
  await page.reload();
  expect(await html(page, 'theme')).toBe('dark');
});
