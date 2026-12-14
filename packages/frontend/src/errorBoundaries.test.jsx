import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';

import App from './App';
import { useAuthStore } from './stores/authStore';
import { API_URL, products, TOKEN, users } from './test/mocks/fixtures';
import { server } from './test/mocks/server';
import { loginAs } from './test/utils';

// Ces tests provoquent de vraies erreurs de rendu à partir de données corrompues,
// pour vérifier qu'une section en panne n'emporte pas le reste de l'application.
const renderAppAt = (path) => {
  window.history.pushState({}, '', path);
  return { user: userEvent.setup(), ...render(<App />) };
};

// Un stock renvoyé sous forme d'objet fait planter le rendu de la liste (« Objects are not valid as a React child »).
const serveCorruptedProducts = () =>
  server.use(
    http.get(`${API_URL}/products`, () =>
      HttpResponse.json({ data: [{ ...products[0], stock: { count: 3 } }], message: 'success' })
    )
  );

describe('Error boundaries in the application', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('isolates a crashing page: the navigation keeps working', async () => {
    loginAs();
    serveCorruptedProducts();
    const { user } = renderAppAt('/products');

    const fallback = await screen.findByRole('alert');
    expect(within(fallback).getByRole('heading', { name: 'Product list could not be displayed' })).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Users' }));

    expect(
      await screen.findByRole('heading', { name: `${users[0].firstname} ${users[0].lastname}` })
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('recovers the crashed page with "Try again" once the data is fixed', async () => {
    loginAs();
    serveCorruptedProducts();
    const { user } = renderAppAt('/products');
    await screen.findByRole('alert');

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: products[0].name })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('isolates a crashing navigation: the page is still displayed', async () => {
    localStorage.setItem('token', TOKEN);
    // Un utilisateur stocké illisible fait échouer JSON.parse dans la barre de navigation.
    localStorage.setItem('user', '{not json');
    useAuthStore.getState().syncFromStorage();
    renderAppAt('/products');

    expect(screen.getByRole('heading', { name: 'Navigation could not be displayed' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: products[0].name })).toBeInTheDocument();
  });

  it('does not show any fallback when nothing fails', async () => {
    loginAs();
    renderAppAt('/products');

    expect(await screen.findByRole('heading', { name: products[0].name })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
