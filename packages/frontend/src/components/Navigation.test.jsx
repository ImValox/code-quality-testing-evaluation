import { screen } from '@testing-library/react';

import { useAuthStore } from '../stores/authStore';
import { loginAs, renderWithRouter } from '../test/utils';
import Navigation from './Navigation';

describe('Navigation', () => {
  it('renders the links and greets the stored user', () => {
    loginAs({ firstname: 'Ada', role: 'admin' });

    renderWithRouter(<Navigation />);

    expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('href', '/users');
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products');
    expect(screen.getByText(/^Good (morning|afternoon|evening), Ada/)).toBeInTheDocument();
  });

  it('hides the admin links for a regular user', () => {
    loginAs({ firstname: 'Bob', role: 'user' });

    renderWithRouter(<Navigation />);

    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Products' })).toBeInTheDocument();
  });

  it('falls back to "User" when no user is stored', () => {
    renderWithRouter(<Navigation />);

    expect(screen.getByText(/, User /)).toBeInTheDocument();
  });

  it('clears the session, updates the auth store and goes to /login on logout', async () => {
    loginAs();
    const { user } = renderWithRouter(<Navigation />, { route: '/products' });

    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });
});
