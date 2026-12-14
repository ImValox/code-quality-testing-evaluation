import { screen, waitFor } from '@testing-library/react';

import { useAuthStore } from '../stores/authStore';
import { authUser, credentials, TOKEN } from '../test/mocks/fixtures';
import { renderWithRouter } from '../test/utils';
import Login from './Login';

const fillAndSubmit = async (user, { password, username }) => {
  await user.type(screen.getByPlaceholderText('Username'), username);
  await user.type(screen.getByPlaceholderText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Login' }));
};

describe('Login', () => {
  it('renders the form and a link to the register page', () => {
    renderWithRouter(<Login />);

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register');
  });

  it('stores the session, updates the auth store and redirects to /products on success', async () => {
    const { user } = renderWithRouter(<Login />, { route: '/login' });

    await fillAndSubmit(user, credentials);

    // findByTestId répondrait tout de suite (l'élément existe déjà) : on attend la redirection.
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/products'));
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(localStorage.getItem('token')).toBe(TOKEN);
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(authUser);
  });

  it('shows the API error message for an unknown user', async () => {
    const { user } = renderWithRouter(<Login />, { route: '/login' });

    await fillAndSubmit(user, { password: 'whatever', username: 'nobody' });

    expect(await screen.findByText('No user found.')).toBeInTheDocument();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });

  it('shows a generic error message for a wrong password', async () => {
    const { user } = renderWithRouter(<Login />);

    await fillAndSubmit(user, { ...credentials, password: 'wrong' });

    expect(await screen.findByText('An error occurred')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
