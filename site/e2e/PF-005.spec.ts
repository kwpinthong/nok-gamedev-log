import { test, expect } from '@playwright/test';

// Case paths have no base; relative goto keeps the baseURL path. Pathnames live under /nok-gamedev-log/.
const BASE = '/nok-gamedev-log';
const menu = (page: import('@playwright/test').Page) => page.locator('nav[aria-label="เมนูหลัก"] a');

test('PF-005_C1_latest_3_newest', { tag: '@fixture-posts4' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('posts4');
  await page.goto('');
  const posts = page.locator('[data-test=latest] article');
  await expect(posts).toHaveCount(3);
  await expect(posts.nth(0)).toContainText('12-12');
  await expect(posts.nth(1)).toContainText('12-05');
  await expect(posts.nth(2)).toContainText('12-02');
  await expect(page.locator('[data-test=all-posts]')).toHaveAttribute('href', /\/devlog$/);
});

test('PF-005_C2_empty_state', { tag: '@fixture-empty' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('empty');
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('');
  await expect(page.locator('[data-test=latest]')).toContainText('ยังไม่มีบันทึก');
  const slots = page.locator('[data-test=slots] > *');
  await expect(slots).toHaveCount(3);
  for (const s of await slots.all()) await expect(s).toContainText('Empty slot');
  // Google Fonts may be unreachable offline; that is not a page error.
  expect(errors.filter((e) => !/fonts\.(googleapis|gstatic)|ERR_/.test(e))).toEqual([]);
});

test('PF-005_C3_quest_status', { tag: '@fixture-home' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('home');
  await page.goto('');
  const rounds = page.locator('[data-test=quest] [data-round]');
  await expect(rounds).toHaveCount(5);
  expect(await rounds.evaluateAll((els) => els.map((e) => e.getAttribute('data-status')))).toEqual(['done', 'now', 'locked', 'locked', 'locked']);
});

test('PF-005_C4_home_slots', { tag: '@fixture-home' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('home');
  await page.goto('');
  const slots = page.locator('[data-test=slots] > *');
  await expect(slots).toHaveCount(3);
  await expect(slots.nth(0).locator('a')).toHaveAttribute('href', `${BASE}/projects/a`);
  await expect(slots.nth(1).locator('a')).toHaveAttribute('href', `${BASE}/projects/b`);
  await expect(slots.nth(2)).toContainText('Empty slot');
  await expect(page.getByText('Empty slot')).toHaveCount(1);
});

test('PF-005_C4_projects4_slots', { tag: '@fixture-projects4' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('projects4');
  await page.goto('');
  await expect(page.locator('[data-test=slots] > *')).toHaveCount(4);
  await expect(page.getByText('Empty slot')).toHaveCount(0);
});

test('PF-005_C5_menu_journey', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const targets: [RegExp, string][] = [
    [/^Continue/, 'devlog'],
    [/^Load game/, 'projects'],
    [/^Dojo/, 'practice'],
    [/^Training/, 'training'],
    [/^Credits/, 'about'],
  ];
  for (const [label, path] of targets) {
    await page.goto('');
    await menu(page).filter({ hasText: label }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/${path}$`));
    expect(new URL(page.url()).pathname).toBe(`${BASE}/${path}`);
  }
  await page.goto('');
  await menu(page).filter({ hasText: /^Options/ }).click();
  await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
});

test('PF-005_C6_mobile_fold', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('');
  await expect(page.locator('h1')).toHaveText('NOK QUEST');
  const bird = page.locator('[data-test=bird]');
  await expect(bird).toBeVisible();
  const bb = await bird.boundingBox();
  expect(bb!.y + bb!.height).toBeLessThanOrEqual(844);
  const first = menu(page).first();
  await expect(first).toBeVisible();
  const box = await first.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
