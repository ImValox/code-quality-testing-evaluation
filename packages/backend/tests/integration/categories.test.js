const request = require('supertest');

const app = require('../../src/app');

describe('Categories API', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    const admin = await request(app).post('/api/auth/login').send({ password: 'admin123', username: 'admin' });
    adminToken = admin.body.token;
    const user = await request(app)
      .post('/api/auth/register')
      .send({ firstname: 'Cat', lastname: 'User', password: 'Str0ngPass', username: 'category-user' });
    userToken = user.body.token;
  });

  const asAdmin = (req) => req.set('Authorization', `Bearer ${adminToken}`);

  it('lists the seeded categories', async () => {
    const res = await asAdmin(request(app).get('/api/categories'));

    expect(res.status).toBe(200);
    expect(res.body.data.map((category) => category.name)).toEqual(['Audio', 'Computers', 'Phones']);
  });

  it('creates, reads, updates and deletes a category', async () => {
    const created = await asAdmin(request(app).post('/api/categories')).send({ name: 'Gaming' });
    expect(created.status).toBe(201);
    expect(created.body).toEqual({ id: expect.any(Number), name: 'Gaming' });
    const { id } = created.body;

    const read = await asAdmin(request(app).get(`/api/categories/${id}`));
    expect(read.body.data).toEqual(expect.objectContaining({ id, name: 'Gaming' }));

    const updated = await asAdmin(request(app).put(`/api/categories/${id}`)).send({ name: 'Video games' });
    expect(updated.body).toEqual({ id, name: 'Video games' });

    const deleted = await asAdmin(request(app).delete(`/api/categories/${id}`));
    expect(deleted.status).toBe(204);

    const missing = await asAdmin(request(app).get(`/api/categories/${id}`));
    expect(missing.status).toBe(404);
  });

  it.each([
    ['post', '/api/categories', {}, 400],
    ['post', '/api/categories', { name: 'Audio' }, 409],
    ['put', '/api/categories/1', { name: ' ' }, 400],
    ['put', '/api/categories/1', { name: 'Phones' }, 409],
    ['put', '/api/categories/9999', { name: 'X' }, 404],
    ['delete', '/api/categories/9999', {}, 404],
    ['get', '/api/categories/9999', {}, 404]
  ])('%s %s with %j responds %i', async (method, path, body, status) => {
    const res = await asAdmin(request(app)[method](path)).send(body);

    expect(res.status).toBe(status);
  });

  it('associates products with a category and filters them', async () => {
    const category = await asAdmin(request(app).post('/api/categories')).send({ name: 'Accessories' });
    await asAdmin(request(app).post('/api/products')).send({
      category_id: category.body.id,
      name: 'Mouse pad',
      price: 9.9,
      stock: 3
    });

    const res = await asAdmin(request(app).get(`/api/products?category=${category.body.id}`));

    expect(res.body.data).toEqual([expect.objectContaining({ category_name: 'Accessories', name: 'Mouse pad' })]);
  });

  it('keeps the products when their category is deleted', async () => {
    const category = await asAdmin(request(app).post('/api/categories')).send({ name: 'Temporary' });
    const product = await asAdmin(request(app).post('/api/products')).send({
      category_id: category.body.id,
      name: 'Cable',
      price: 5,
      stock: 1
    });

    await asAdmin(request(app).delete(`/api/categories/${category.body.id}`));

    const res = await asAdmin(request(app).get(`/api/products/${product.body.id}`));
    expect(res.body.data).toEqual(expect.objectContaining({ category_id: null, name: 'Cable' }));
  });

  it('forbids changes to non-admin users (403)', async () => {
    const res = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Nope' });

    expect(res.status).toBe(403);
  });
});
