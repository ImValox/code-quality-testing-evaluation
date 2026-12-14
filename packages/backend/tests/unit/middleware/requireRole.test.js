const requireRole = require('../../../src/middleware/requireRole');
const { mockRequest, mockResponse } = require('../../helpers/http');

describe('requireRole middleware', () => {
  it('calls next() when the user has the required role', () => {
    const next = jest.fn();
    const res = mockResponse();

    requireRole('admin')(mockRequest({ user: { id: 1, role: 'admin' } }), res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('responds 403 when the user does not have the role', () => {
    const next = jest.fn();
    const res = mockResponse();

    requireRole('admin')(mockRequest({ user: { id: 2, role: 'user' } }), res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden' });
  });

  it('responds 401 when no user is authenticated', () => {
    const next = jest.fn();
    const res = mockResponse();

    requireRole('admin')(mockRequest(), res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
