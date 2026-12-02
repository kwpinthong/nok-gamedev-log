export type Settings = {
  theme: 'Auto' | 'Light' | 'Dark';
  font: 'Pixel' | 'Rounded' | 'Clean';
  size: 'S' | 'M' | 'L';
  motion: 'Auto' | 'On' | 'Off';
};
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export const KEY = 'nq.settings.v1';
export const DEFAULTS: Settings = { theme: 'Auto', font: 'Pixel', size: 'M', motion: 'Auto' };
export const CHOICES: { [K in keyof Settings]: Settings[K][] } = {
  theme: ['Auto', 'Light', 'Dark'],
  font: ['Pixel', 'Rounded', 'Clean'],
  size: ['S', 'M', 'L'],
  motion: ['Auto', 'On', 'Off'],
};

export function loadSettings(storage: Store): Settings {
  try {
    const raw = JSON.parse(storage.getItem(KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
    const out = { ...DEFAULTS };
    for (const k of Object.keys(CHOICES) as (keyof Settings)[]) {
      if ((CHOICES[k] as string[]).includes(raw[k])) (out as Record<string, string>)[k] = raw[k];
    }
    return out;
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(storage: Store, s: Settings): Settings {
  try {
    storage.setItem(KEY, JSON.stringify(s));
  } catch {
    // storage full or blocked: settings still apply for this visit
  }
  return s;
}

export function resolveTheme(theme: Settings['theme'], prefersDark: boolean): 'light' | 'dark' {
  return theme === 'Auto' ? (prefersDark ? 'dark' : 'light') : theme === 'Dark' ? 'dark' : 'light';
}

export function resolveMotion(motion: Settings['motion'], prefersReduced: boolean): 'on' | 'off' {
  return motion === 'Auto' ? (prefersReduced ? 'off' : 'on') : motion === 'On' ? 'on' : 'off';
}
