import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test('PF-004_C7_build_empty_fixture', { tag: '@fixture-empty' }, async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBe('empty');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const res = await page.goto('');
  expect(res?.ok()).toBe(true);
  await expect(page.locator('h1')).toBeVisible();
  expect(errors).toEqual([]);
});

test('PF-004_C8_real_build_has_no_fixture_text', async ({ page }) => {
  expect(process.env.NQ_FIXTURE).toBeUndefined();
  const hits = walk('dist').filter((f) => readFileSync(f).includes('FIXTURE-ONLY'));
  expect(hits).toEqual([]);
  const res = await page.goto('');
  expect(res?.ok()).toBe(true);
});
