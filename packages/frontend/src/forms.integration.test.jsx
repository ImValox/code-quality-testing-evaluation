import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';

import App from './App';
import { API_URL, credentials, products, TOKEN } from './test/mocks/fixtures';
import { serverError, unauthorized } from './test/mocks/handlers';
import { server } from './test/mocks/server';
import { loginAs } from './test/utils';

// Rend l'application complète à partir d'une URL et compte les requêtes envoyées à l'API.
const renderAppAt = (path) => {
  const requests = [];
  server.events.on('request:start', ({ request }) =>
    requests.push(`${request.method} ${new URL(request.url).pathname}`)
  );
  window.history.pushState({}, '', path);
  return { requests, user: userEvent.setup(), ...render(<App />) };
};

const productNames = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

afterEach(() => {
  server.events.removeAllListeners();
});

describe('Login form', () => {
  it('logs the user in and shows the product list', async () => {
    const { user } = renderAppAt('/login');

    await user.type(screen.getByLabelText('Username'), credentials.username);
    await user.type(screen.getByLabelText('Password'), credentials.password);
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('heading', { name: products[0].name })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/products');
  });

  it.each([
    ['both fields are empty', {}],
    ['the password is missing', { username: 'ada' }],
    ['the username is only spaces', { password: 'secret123', username: '   ' }]
  ])('shows a validation error and sends nothing when %s', async (_, values) => {
    const { requests, user } = renderAppAt('/login');

    if (values.username) await user.type(screen.getByLabelText('Username'), values.username);
    if (values.password) await user.type(screen.getByLabelText('Password'), values.password);
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByText('Username and password are required')).toBeInTheDocument();
    expect(requests).toEqual([]);
    expect(window.location.pathname).toBe('/login');
  });

  it('shows the error returned by the API', async () => {
    const { user } = renderAppAt('/login');

    await user.type(screen.getByLabelText('Username'), 'nobody');
    await user.type(screen.getByLabelText('Password'), 'whatever');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('No user found.')).toBeInTheDocument();
  });
});

describe('Register form', () => {
  const validUser = { firstname: 'Grace', lastname: 'Hopper', password: 'Cobol1959', username: 'grace' };

  const fillForm = async (user, values) => {
    const fields = { firstname: 'First Name', lastname: 'Last Name', password: 'Password', username: 'Username' };
    for (const [key, label] of Object.entries(fields)) {
      const input = screen.getByLabelText(label);
      await user.clear(input);
      if (values[key]) await user.type(input, values[key]);
    }
  };

  it('creates the account and shows the product list', async () => {
    let body;
    server.use(
      http.post(`${API_URL}/auth/register`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ auth: true, token: TOKEN }, { status: 201 });
      })
    );
    const { user } = renderAppAt('/register');

    await fillForm(user, validUser);
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByRole('heading', { name: products[0].name })).toBeInTheDocument();
    expect(body).toEqual(validUser);
    expect(localStorage.getItem('token')).toBe(TOKEN);
  });

  it('shows an error under every empty field and sends nothing', async () => {
    const { requests, user } = renderAppAt('/register');

    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(screen.getByText('First name is required')).toBeInTheDocument();
    expect(screen.getByText('Last name is required')).toBeInTheDocument();
    expect(screen.getByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByLabelText('First Name')).toHaveAttribute('aria-invalid', 'true');
    expect(requests).toEqual([]);
  });

  it('explains what is wrong with a short username and a weak password', async () => {
    const { requests, user } = renderAppAt('/register');

    await fillForm(user, { ...validUser, password: 'weak', username: 'gh' });
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(screen.getByLabelText('Username')).toHaveAccessibleDescription('Username too short');
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Password must be at least 8 characters. Password must contain uppercase. Password must contain number'
    );
    expect(screen.getByLabelText('First Name')).toHaveAttribute('aria-invalid', 'false');
    expect(requests).toEqual([]);
  });

  it('clears the errors once the form is corrected', async () => {
    const { user } = renderAppAt('/register');
    await user.click(screen.getByRole('button', { name: 'Register' }));
    expect(screen.getAllByRole('alert')).toHaveLength(4);

    await fillForm(user, validUser);
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(screen.queryAllByRole('alert')).toHaveLength(0);
  });

  it('shows the error returned by the API', async () => {
    server.use(serverError('post', '/auth/register', 'Error creating user'));
    const { user } = renderAppAt('/register');

    await fillForm(user, validUser);
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByText('Error creating user')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/register');
  });
});

describe('Add product form', () => {
  beforeEach(() => {
    loginAs();
    // AddProduct logue les échecs de création, attendus dans les cas d'erreur.
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  const fillForm = async (user, { name, price, stock }) => {
    if (name) await user.type(screen.getByLabelText('Product Name'), name);
    if (price) await user.type(screen.getByLabelText('Price'), price);
    if (stock) await user.type(screen.getByLabelText('Stock'), stock);
  };

  it('creates the product and shows it in the list', async () => {
    // API avec état : le produit créé est renvoyé par la liste suivante.
    const catalog = [...products];
    server.use(
      http.get(`${API_URL}/products`, () => HttpResponse.json({ data: catalog, message: 'success' })),
      http.post(`${API_URL}/products`, async ({ request }) => {
        const body = await request.json();
        const created = {
          id: catalog.length + 1,
          name: body.name,
          price: Number(body.price),
          stock: Number(body.stock)
        };
        catalog.push(created);
        return HttpResponse.json(created, { status: 201 });
      })
    );
    const { user } = renderAppAt('/products');
    await screen.findByRole('heading', { name: products[0].name });

    await user.click(screen.getByRole('link', { name: 'Add Product' }));
    await fillForm(user, { name: 'Webcam', price: '59.9', stock: '7' });
    await user.click(screen.getByRole('button', { name: 'Add Product' }));

    expect(await screen.findByRole('heading', { name: 'Webcam' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/products');
    expect(productNames()).toEqual([...products.map((product) => product.name), 'Webcam']);
    const webcam = screen.getByRole('heading', { name: 'Webcam' }).parentElement;
    expect(within(webcam).getByText('Price: $59.9')).toBeInTheDocument();
  });

  it('shows an error under every empty field and sends nothing', async () => {
    const { requests, user } = renderAppAt('/add-product');

    await user.click(screen.getByRole('button', { name: 'Add Product' }));

    expect(screen.getByLabelText('Product Name')).toHaveAccessibleDescription('Name is required');
    expect(screen.getByLabelText('Price')).toHaveAccessibleDescription('Valid price is required');
    expect(screen.getByLabelText('Stock')).toHaveAccessibleDescription('Stock must be a number');
    expect(requests).toEqual([]);
  });

  it('rejects a negative price and a negative stock', async () => {
    const { requests, user } = renderAppAt('/add-product');

    await fillForm(user, { name: 'Webcam', price: '-5', stock: '-1' });
    await user.click(screen.getByRole('button', { name: 'Add Product' }));

    expect(screen.getByText('Price must be positive')).toBeInTheDocument();
    expect(screen.getByText('Stock cannot be negative')).toBeInTheDocument();
    expect(screen.getByLabelText('Product Name')).toHaveAttribute('aria-invalid', 'false');
    expect(requests).toEqual([]);
  });

  it('shows the error returned by the API and stays on the form', async () => {
    server.use(unauthorized('post', '/products'));
    const { user } = renderAppAt('/add-product');

    await fillForm(user, { name: 'Webcam', price: '59.9', stock: '7' });
    await user.click(screen.getByRole('button', { name: 'Add Product' }));

    expect(await screen.findByText('No token provided')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/add-product');
  });
});
