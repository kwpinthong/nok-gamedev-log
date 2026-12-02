import { test, expect, type Page } from '@playwright/test';

const answers = (page: Page) => page.getByRole('group', { name: 'คำตอบ' });
const reveal = (page: Page) => page.getByRole('button', { name: 'Reveal' });

test('PF-008_C5_reveal_gate', { tag: '@fixture-training2' }, async ({ page }) => {
  await page.goto('training');
  await expect(page.getByText('FIXTURE-PROBLEM-T1')).toBeVisible();
  await expect(answers(page).getByRole('button', { name: 'จำได้' })).toBeHidden();
  await expect(answers(page).getByRole('button', { name: 'ยังไม่แน่ใจ' })).toBeHidden();
  await expect(page.getByText('FIXTURE-LESSON-T1')).toBeHidden();
  await reveal(page).click();
  await expect(page.getByText('FIXTURE-LESSON-T1')).toBeVisible();
  await expect(page.locator('[data-test=source]')).toHaveAttribute('href', /\/nok-gamedev-log\/devlog\/t1\/?$/);
});

test('PF-008_C6_complete_play_again', { tag: '@fixture-training2' }, async ({ page }) => {
  await page.goto('training');
  await reveal(page).click();
  await answers(page).getByRole('button', { name: 'จำได้' }).click();
  await reveal(page).click();
  await answers(page).getByRole('button', { name: 'ยังไม่แน่ใจ' }).click();
  await expect(page.getByText('Training complete')).toBeVisible();
  await expect(page.getByText('จำได้ 1 · ยังไม่แน่ใจ 1')).toBeVisible();
  await page.getByRole('button', { name: 'Play again' }).click();
  await expect(page.getByText('FIXTURE-PROBLEM-T2')).toBeVisible(); // T2 was answered ยังไม่แน่ใจ
  await page.reload();
  await page.getByRole('group', { name: 'กรองชุด' }).getByRole('button', { name: 'ยังไม่แน่ใจ' }).click();
  await expect(page.getByText('FIXTURE-PROBLEM-T2')).toBeVisible();
  await expect(page.getByText('FIXTURE-PROBLEM-T1')).toHaveCount(0);
  await expect(page.locator('[data-test=counter]')).toHaveText('1/1');
});

test('PF-008_C7_storage_throws', { tag: '@fixture-training2' }, async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
  });
  await page.goto('training');
  for (let i = 0; i < 2; i++) {
    await reveal(page).click();
    await answers(page).getByRole('button', { name: 'จำได้' }).click();
  }
  await expect(page.getByText('Training complete')).toBeVisible();
  expect(errors).toEqual([]);
});

test('PF-008_C8_empty', { tag: '@fixture-empty' }, async ({ page }) => {
  await page.goto('training');
  await expect(page.getByText('No cards yet')).toBeVisible();
  await expect(page.locator('main').getByRole('link', { name: /devlog/i })).toHaveAttribute('href', /\/nok-gamedev-log\/devlog\/?$/);
});

test('PF-008_C9_journey', { tag: '@fixture-training2' }, async ({ page }, info) => {
  await page.goto('');
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'เปิดเมนู' }).click();
    await page.getByRole('navigation', { name: 'เมนูมือถือ' }).getByRole('link', { name: /Training/ }).click();
    await reveal(page).click();
    const box = await answers(page).getByRole('button', { name: 'จำได้' }).boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await answers(page).getByRole('button', { name: 'จำได้' }).click();
    await reveal(page).click();
    await answers(page).getByRole('button', { name: 'จำได้' }).click();
    await expect(page.getByText('Training complete')).toBeVisible();
  } else {
    await page.getByRole('navigation', { name: 'เมนูบนสุด' }).getByRole('link', { name: /Training/ }).click();
    await expect(page).toHaveURL(/\/training\/?$/);
    await expect(page.locator('[data-test=counter]')).toHaveText('1/2');
  }
});
