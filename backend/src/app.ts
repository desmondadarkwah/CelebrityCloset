import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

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

// Health check: tells us the API is alive
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;