import { describe, it, expect } from 'vitest';
import { loadSettings, saveSettings, resolveTheme, resolveMotion } from './settings';

const fake = (raw: string | null) => ({ getItem: () => raw, setItem: () => {} });

describe('PF-003 settings', () => {
  it('PF-003_C1_resolve', () => {
    expect(resolveTheme('Auto', true)).toBe('dark');
    expect(resolveTheme('Auto', false)).toBe('light');
    expect(resolveTheme('Light', true)).toBe('light');
    expect(resolveTheme('Dark', false)).toBe('dark');
    expect(resolveMotion('Auto', true)).toBe('off');
    expect(resolveMotion('Auto', false)).toBe('on');
    expect(resolveMotion('On', true)).toBe('on');
    expect(resolveMotion('Off', false)).toBe('off');
  });

  it('PF-003_C2_load', () => {
    const d = { theme: 'Auto', font: 'Pixel', size: 'M', motion: 'Auto' };
    expect(loadSettings(fake(null))).toEqual(d);
    expect(loadSettings(fake('{x'))).toEqual(d);
    expect(loadSettings(fake(JSON.stringify({ theme: 'Blue', font: 'Comic', size: 'XL', motion: 'On' })))).toEqual({
      ...d,
      motion: 'On',
    });
  });

  it('PF-003_C3_save_throw', () => {
    const s = { theme: 'Light', font: 'Clean', size: 'S', motion: 'Off' } as const;
    const bad = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
    let out;
    expect(() => { out = saveSettings(bad, s); }).not.toThrow();
    expect(out).toBe(s);
  });
});
