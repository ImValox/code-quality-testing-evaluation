import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockSystemTheme, resetTheme } from '../test/matchMedia';
import { THEME_STORAGE_KEY } from '../theme/theme';
import ThemeToggle from './ThemeToggle';

const toggle = () => screen.getByRole('button', { name: 'Dark mode' });

afterEach(resetTheme);

describe('ThemeToggle', () => {
  it('starts in light mode by default', () => {
    render(<ThemeToggle />);

    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('respects a dark system preference', () => {
    mockSystemTheme('dark');

    render(<ThemeToggle />);

    expect(toggle()).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('switches theme and remembers the choice', async () => {
    render(<ThemeToggle />);

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('restores the stored choice on the next visit, even against the system preference', () => {
    mockSystemTheme('light');
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    render(<ThemeToggle />);

    expect(toggle()).toHaveAttribute('aria-pressed', 'true');
  });

  it('follows system changes until the user picks a theme', async () => {
    const system = mockSystemTheme('light');
    render(<ThemeToggle />);

    act(() => system.change('dark'));
    expect(document.documentElement).toHaveClass('dark');
    act(() => system.change('light'));
    expect(document.documentElement).not.toHaveClass('dark');

    await userEvent.click(toggle());
    expect(document.documentElement).toHaveClass('dark');
    act(() => system.change('light'));
    expect(document.documentElement).toHaveClass('dark');
  });

  it('stops listening to the system once unmounted', () => {
    const system = mockSystemTheme('light');
    const { unmount } = render(<ThemeToggle />);

    unmount();

    expect(system.listeners.size).toBe(0);
  });
});
