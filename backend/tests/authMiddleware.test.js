import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

function createRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('protect rejects missing or malformed bearer tokens', async () => {
  const res = createRes();
  let called = false;
  await protect({ headers: {} }, res, () => { called = true; });
  assert.equal(called, false);
  assert.equal(res.statusCode, 401);

  const res2 = createRes();
  await protect({ headers: { authorization: 'Bearer   ' } }, res2, () => { called = true; });
  assert.equal(called, false);
  assert.equal(res2.statusCode, 401);
});

test('protect rejects tokens for deleted users', async () => {
  process.env.JWT_SECRET = 'unit-test-secret';
  const origFindById = User.findById;
  User.findById = () => ({ select: async () => null });
  try {
    const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
    const res = createRes();
    let called = false;
    await protect({ headers: { authorization: `Bearer ${token}` } }, res, () => { called = true; });
    assert.equal(called, false);
    assert.equal(res.statusCode, 401);
  } finally {
    User.findById = origFindById;
  }
});

test('protect attaches valid user and calls next', async () => {
  process.env.JWT_SECRET = 'unit-test-secret';
  const fakeUser = { _id: '507f1f77bcf86cd799439011', name: 'Test Driver' };
  const origFindById = User.findById;
  User.findById = () => ({ select: async () => fakeUser });
  try {
    const token = jwt.sign({ id: fakeUser._id }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createRes();
    let called = false;
    await protect(req, res, () => { called = true; });
    assert.equal(called, true);
    assert.equal(req.user, fakeUser);
  } finally {
    User.findById = origFindById;
  }
});
