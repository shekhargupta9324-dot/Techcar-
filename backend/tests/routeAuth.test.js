import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import adminRoutes from '../routes/admin.js';
import carRoutes from '../routes/cars.js';
import chatRoutes from '../routes/chat.js';
import documentRoutes from '../routes/documents.js';
import forumRoutes from '../routes/forum.js';
import locationRoutes from '../routes/location.js';
import paymentRoutes from '../routes/payments.js';
import reminderRoutes from '../routes/reminders.js';
import upload from '../middleware/uploadMiddleware.js';

function startTestApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/cars', carRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/reminders', reminderRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/location', locationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/forum', forumRoutes);

  app.post('/__upload', upload.single('file'), (req, res) => {
    const filePath = req.file?.path;
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ ok: true, filename: req.file?.filename });
  });

  app.use((err, _req, res, _next) => {
    res.status(400).json({ ok: false, message: err.message });
  });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('protected API routes reject unauthenticated requests with 401', async () => {
  const { server, baseUrl } = await startTestApp();
  try {
    const checks = [
      ['GET', '/api/cars'],
      ['GET', '/api/documents/file/sample.pdf'],
      ['GET', '/api/reminders'],
      ['GET', '/api/payments'],
      ['GET', '/api/location?type=RTO&pincode=400058'],
      ['GET', '/api/admin/users'],
      ['POST', '/api/chat'],
      ['GET', '/api/chat/thread_1'],
      ['GET', '/api/forum'],
    ];

    for (const [method, route] of checks) {
      const res = await fetch(`${baseUrl}${route}`, {
        method,
        headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
        body: method === 'POST' ? JSON.stringify({ message: 'hi' }) : undefined,
      });
      assert.equal(res.status, 401, `${method} ${route} should return 401, got ${res.status}`);
    }
  } finally {
    server.close();
  }
});

test('upload middleware accepts valid PNG and rejects disguised files', async () => {
  const { server, baseUrl } = await startTestApp();
  try {
    const validForm = new FormData();
    validForm.append('file', new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' }), 'rc.png');
    const okRes = await fetch(`${baseUrl}/__upload`, { method: 'POST', body: validForm });
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.equal(okBody.ok, true);
    assert.match(okBody.filename, /^file-[0-9a-f-]+\.png$/);

    const badForm = new FormData();
    badForm.append('file', new Blob(['#!/bin/sh'], { type: 'application/octet-stream' }), 'evil.png.exe');
    const badRes = await fetch(`${baseUrl}/__upload`, { method: 'POST', body: badForm });
    assert.equal(badRes.status, 400);
  } finally {
    server.close();
  }
});
