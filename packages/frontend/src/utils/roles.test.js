import { getStoredUser, isAdmin } from './roles';

describe('roles utils', () => {
  it('detects an admin user', () => {
    localStorage.setItem('user', JSON.stringify({ role: 'admin' }));

    expect(isAdmin()).toBe(true);
  });

  it('returns false for a regular or missing user', () => {
    expect(isAdmin()).toBe(false);

    localStorage.setItem('user', JSON.stringify({ role: 'user' }));
    expect(isAdmin()).toBe(false);
  });

  it('returns the stored user, or an empty object', () => {
    expect(getStoredUser()).toEqual({});

    localStorage.setItem('user', JSON.stringify({ firstname: 'Ada' }));
    expect(getStoredUser()).toEqual({ firstname: 'Ada' });
  });

  it('is not admin when the stored user is invalid', () => {
    localStorage.setItem('user', '{invalid');

    expect(isAdmin()).toBe(false);
  });
});
