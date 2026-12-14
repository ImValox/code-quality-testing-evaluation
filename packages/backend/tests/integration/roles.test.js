const request = require('supertest');

const app = require('../../src/app');

describe('Admin routes', () => {
  let userToken;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ firstname: 'Basic', lastname: 'User', password: 'Str0ngPass', username: 'basic-user' });
    userToken = res.body.token;
  });

  it.each([
    ['get', '/api/auth/users'],
    ['get', '/api/auth/similar-usernames'],
    ['post', '/api/products'],
    ['patch', '/api/products/1/stock']
  ])('%s %s responds 403 for a non-admin user', async (method, path) => {
    const res = await request(app)[method](path).set('Authorization', `Bearer ${userToken}`).send({ stock: 1 });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Forbidden' });
  });

  it('still lets a non-admin user read the products', async () => {
    const res = await request(app).get('/api/products').set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
  });
});
