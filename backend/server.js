import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import dns from 'dns';
import startCronJobs from './jobs/reminderCron.js';
import User from './models/User.js';

import authRoutes from './routes/auth.js';
import carRoutes from './routes/cars.js';
import documentRoutes from './routes/documents.js';
import reminderRoutes from './routes/reminders.js';
import paymentRoutes from './routes/payments.js';
import locationRoutes from './routes/location.js';
import adminRoutes from './routes/admin.js';
import chatRoutes from './routes/chat.js';
import forumRoutes from './routes/forum.js';

dns.setServers(['1.1.1.1', '8.8.8.8']);
dotenv.config();

const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const envOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
};

startCronJobs();

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false }));

app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/forum', forumRoutes);

app.get('/', (_req, res) => res.json({ status: 'ok', service: 'techcar-api' }));

app.use((err, _req, res, next) => {
  if (!err) return next();
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File exceeds the 5 MB limit.' : err.message;
    return res.status(400).json({ success: false, message: msg });
  }
  if (err.message === 'Only JPG, PNG, and PDF files are allowed.') {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error('Unhandled server error:', err.message);
  return res.status(500).json({ success: false, message: 'Internal server error.' });
});

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB error: ${error.message}`);
  }
};

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [...allowedOrigins],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});
app.set('io', io);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token || !process.env.JWT_SECRET) {
      return next(new Error('Unauthorized'));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const exists = await User.exists({ _id: decoded.id });
    if (!exists) return next(new Error('Unauthorized'));
    socket.userId = String(decoded.id);
    return next();
  } catch {
    return next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  socket.on('disconnect', () => {});
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});