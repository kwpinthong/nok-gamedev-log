import { test, expect, type Page } from '@playwright/test';
import { githubUser } from '../src/config';

const BASE = '/nok-gamedev-log';
const LOADER = '**/play/demo/Build/demo.loader.js';
const ok = `window.createUnityInstance = async (canvas, cfg, onProgress) => { onProgress(0.62); await new Promise(r => setTimeout(r, 400)); return { SetFullscreen() {}, Quit: async () => {} }; };`;
const fail = `window.createUnityInstance = async (canvas, cfg, onProgress) => { onProgress(0.62); throw new Error('boom'); };`;
const stub = (page: Page, js: string) => page.route(LOADER, (r) => r.fulfill({ contentType: 'text/javascript', body: js }));

test('PF-006_C1_filter', { tag: '@fixture-projects' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('projects');
  const cards = page.locator('[data-test=project-card]');
  const btn = (n: string) => page.getByRole('button', { name: n, exact: true }).or(page.getByRole('link', { name: n, exact: true }));
  await page.goto('projects?kind=work');
  await expect(cards).toHaveCount(1);
  await expect(btn('Work')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('projects?kind=jam');
  await expect(cards).toHaveCount(0);
  await expect(page.locator('main')).toContainText('ยังไม่มีผลงานในหมวดนี้');
  await page.goto('projects?kind=xyz');
  await expect(cards).toHaveCount(2);
  await expect(btn('All')).toHaveAttribute('aria-pressed', 'true');
});

test('PF-006_C2_real_detail', async ({ page }) => {
  await page.goto('projects/dimension-breaker');
  await expect(page.locator('[data-test=no-image]')).toContainText('ยังไม่มีภาพ');
  await expect(page.getByRole('link', { name: 'Play' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveCount(0);
  await expect(page.locator('main img, main pre')).toHaveCount(0);
});

test('PF-006_C3_play_ready', { tag: '@fixture-projects' }, async ({ page }) => {
  await stub(page, ok);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('projects/demo');
  await page.getByRole('link', { name: 'Play' }).click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/play/demo/?$`));
  expect(new URL(page.url()).pathname).toBe(`${BASE}/play/demo`);
  const st = page.locator('[data-test=play-status]');
  await expect(st).toContainText('62%');
  await expect(st).toHaveAttribute('data-status', 'ready', { timeout: 5000 });
  await expect(page.getByRole('button', { name: 'Fullscreen' })).toBeVisible();
});

test('PF-006_C4_play_retry', { tag: '@fixture-projects' }, async ({ page }) => {
  await page.route(LOADER, (r) => r.abort());
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('play/demo');
  const st = page.locator('[data-test=play-status]');
  await expect(st).toHaveAttribute('data-status', 'failed');
  await expect(st).toContainText('Load failed');
  await page.unroute(LOADER);
  await stub(page, ok);
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(st).toHaveAttribute('data-status', 'ready', { timeout: 5000 });
});

test('PF-006_C5_phone_gate', { tag: '@fixture-projects' }, async ({ page }) => {
  const hits: string[] = [];
  page.on('request', (r) => /\.loader\.js/.test(r.url()) && hits.push(r.url()));
  await stub(page, ok);
  await page.setViewportSize({ width: 699, height: 900 });
  await page.goto('play/demo');
  await expect(page.getByText('On a phone?')).toBeVisible();
  await expect(page.getByRole('link', { name: 'ดูคลิป' })).toHaveAttribute('href', 'https://example.com/clip');
  await page.waitForTimeout(500);
  expect(hits).toEqual([]);
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto('play/demo');
  await expect(page.locator('[data-test=play-status]')).toHaveAttribute('data-status', 'ready', { timeout: 5000 });
  expect(hits.length).toBeGreaterThan(0);
});

test('PF-006_C6_related_stats', { tag: '@fixture-projects' }, async ({ page }) => {
  await page.goto('projects/dimension-breaker');
  const links = page.locator('[data-test=related] a');
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute('href', /\/nok-gamedev-log\/devlog\/related$/);
  const stats = page.locator('[data-test=stats]');
  for (const t of ['Unity', 'C#', 'Git']) await expect(stats).toContainText(t);
});

test('PF-006_C7_journey', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop journey');
  await page.goto('');
  await page.getByRole('navigation', { name: 'เมนูบนสุด' }).getByRole('link', { name: /Projects/ }).click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await page.locator('[data-test=project-card]').filter({ hasText: 'Dimension Breaker' }).getByRole('link').first().click();
  await expect(page).toHaveURL(/\/projects\/dimension-breaker\/?$/);
  await page.getByRole('navigation', { name: 'breadcrumb' }).getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await page.getByRole('navigation', { name: 'เมนูบนสุด' }).getByRole('link', { name: /About/ }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(page.locator(`main a[href="https://github.com/${githubUser}"]`)).toBeVisible();
});
