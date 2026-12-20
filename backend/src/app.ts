import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';
import categoryRoutes from './modules/categories/category.routes';
import cookieParser from 'cookie-parser';
import authRoutes from './modules/auth/auth.routes';

const app = express();

// Security headers
app.use(helmet());

// Only our frontend is allowed to call this API
app.use(
  cors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:3000',
    credentials: true,
  })
);

// Read JSON request bodies (limited size, to block oversized requests)
app.use(express.json({ limit: '1mb' }));

app.use(cookieParser());

// Health check: tells us the API is alive
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/categories', categoryRoutes);

app.use('/api/auth', authRoutes);

// Must come after all routes
app.use(notFound);
app.use(errorHandler);

export default app;