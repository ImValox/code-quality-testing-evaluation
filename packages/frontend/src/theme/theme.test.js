import { mockSystemTheme, resetTheme } from '../test/matchMedia';
import {
  applyTheme,
  getInitialTheme,
  getStoredTheme,
  getSystemTheme,
  onSystemThemeChange,
  storeTheme,
  THEME_STORAGE_KEY
} from './theme';

afterEach(() => {
  resetTheme();
  jest.restoreAllMocks();
});

describe('stored theme', () => {
  it('reads back a stored choice', () => {
    storeTheme('dark');

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(getStoredTheme()).toBe('dark');
  });

  it('ignores missing or unknown values', () => {
    expect(getStoredTheme()).toBeNull();

    localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    expect(getStoredTheme()).toBeNull();
  });

  it('never throws when the storage is unavailable', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(getStoredTheme()).toBeNull();
    expect(() => storeTheme('dark')).not.toThrow();
  });
});

describe('system theme', () => {
  it('follows prefers-color-scheme', () => {
    mockSystemTheme('dark');
    expect(getSystemTheme()).toBe('dark');

    const system = mockSystemTheme('light');
    expect(getSystemTheme()).toBe('light');
    expect(system.queries).toEqual(['(prefers-color-scheme: dark)']);
  });

  it('defaults to light when matchMedia is not supported', () => {
    expect(getSystemTheme()).toBe('light');
    expect(onSystemThemeChange(jest.fn())).toEqual(expect.any(Function));
  });

  it('notifies changes until unsubscribed', () => {
    const system = mockSystemTheme('light');
    const callback = jest.fn();

    const unsubscribe = onSystemThemeChange(callback);
    system.change('dark');
    unsubscribe();
    system.change('light');

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('dark');
    expect(system.listeners.size).toBe(0);
  });
});

describe('initial theme', () => {
  it('prefers the stored choice over the system preference', () => {
    mockSystemTheme('dark');
    storeTheme('light');

    expect(getInitialTheme()).toBe('light');
  });

  it('falls back to the system preference', () => {
    mockSystemTheme('dark');

    expect(getInitialTheme()).toBe('dark');
  });
});

describe('applyTheme', () => {
  it('toggles the dark class on <html>', () => {
    applyTheme('dark');
    expect(document.documentElement).toHaveClass('dark');

    applyTheme('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });
});
