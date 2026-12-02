import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Build itself is done by scripts/e2e.mjs against real content (NQ_FIXTURE unset); this pins the committed data it built from.
test('PF-009_C10_committed_dojo_json', async () => {
  expect(process.env.NQ_FIXTURE).toBeUndefined();
  const { exercises } = JSON.parse(readFileSync('src/data/dojo.json', 'utf8'));
  expect(exercises.find((e: { id: string }) => e.id === 'R1_01')).toMatchObject({ passed: 0, total: 0, ranAt: null });
});
