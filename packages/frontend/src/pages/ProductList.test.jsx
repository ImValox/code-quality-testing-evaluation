import { screen, waitFor } from '@testing-library/react';

import { serverError } from '../test/mocks/handlers';
import { server } from '../test/mocks/server';
import { loginAs, renderWithRouter } from '../test/utils';
import ProductList from './ProductList';

const productNames = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

const renderList = async () => {
  const result = renderWithRouter(<ProductList />, { route: '/products' });
  await screen.findByRole('heading', { name: 'Keyboard' });
  return result;
};

describe('ProductList', () => {
  beforeEach(() => {
    loginAs();
  });

  it('renders the products returned by the API', async () => {
    await renderList();

    expect(productNames()).toEqual(['Keyboard', 'Monitor', 'Headphones']);
    expect(screen.getByText('Price: $199')).toBeInTheDocument();
    expect(screen.getByText('Stock: 0')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add Product' })).toHaveAttribute('href', '/add-product');
  });

  it('hides the add button for a regular user', async () => {
    loginAs({ firstname: 'Bob', role: 'user' });

    await renderList();

    expect(screen.queryByRole('link', { name: 'Add Product' })).not.toBeInTheDocument();
  });

  it('shows the category of each product and filters by category', async () => {
    const { user } = await renderList();
    const categorySelect = screen.getByRole('combobox', { name: 'Filter by category' });

    expect(screen.getAllByText('Computers').length).toBeGreaterThan(0);
    await screen.findByRole('option', { name: 'Audio' });

    await user.selectOptions(categorySelect, 'Audio');

    await waitFor(() => expect(productNames()).toEqual(['Headphones']));
  });

  it('searches the products through the API once the user stops typing', async () => {
    const searches = [];
    server.events.on('request:start', ({ request }) => {
      const q = new URL(request.url).searchParams.get('q');
      if (q) searches.push(q);
    });
    const { user } = await renderList();

    await user.type(screen.getByPlaceholderText('Search products...'), 'keyboard');

    await waitFor(() => expect(productNames()).toEqual(['Keyboard']));
    expect(searches).toEqual(['keyboard']);
    server.events.removeAllListeners();
  });

  it('filters the products by price range', async () => {
    const { user } = await renderList();

    await user.type(screen.getByRole('spinbutton', { name: 'Minimum price' }), '50');
    await waitFor(() => expect(productNames()).toEqual(['Monitor', 'Headphones']));

    await user.type(screen.getByRole('spinbutton', { name: 'Maximum price' }), '100');
    await waitFor(() => expect(productNames()).toEqual(['Headphones']));
  });

  it('sorts the products', async () => {
    const { user } = await renderList();
    const sortSelect = screen.getByRole('combobox', { name: 'Sort products' });

    await user.selectOptions(sortSelect, 'price-desc');
    await waitFor(() => expect(productNames()).toEqual(['Monitor', 'Headphones', 'Keyboard']));

    await user.selectOptions(sortSelect, 'name-asc');
    await waitFor(() => expect(productNames()).toEqual(['Headphones', 'Keyboard', 'Monitor']));
  });

  it('filters the products by stock status', async () => {
    const { user } = await renderList();
    const stockSelect = screen.getByRole('combobox', { name: 'Filter by stock' });

    await user.selectOptions(stockSelect, 'out');
    expect(productNames()).toEqual(['Monitor']);

    await user.selectOptions(stockSelect, 'low');
    expect(productNames()).toEqual(['Headphones']);
  });

  it('shows an empty-state message when nothing matches', async () => {
    const { user } = await renderList();

    await user.type(screen.getByPlaceholderText('Search products...'), 'zzzzzzzz');

    expect(await screen.findByText('No products found matching your criteria')).toBeInTheDocument();
    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
  });

  it('shows the empty state when the API fails', async () => {
    // getProducts intercepte l'erreur, la logue et renvoie une liste vide.
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    server.use(serverError('get', '/products'));

    renderWithRouter(<ProductList />, { route: '/products' });

    expect(await screen.findByText('No products found matching your criteria')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith('Error fetching products:', expect.anything());
  });
});
