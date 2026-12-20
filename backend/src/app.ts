import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';
import categoryRoutes from './modules/categories/category.routes';
import cookieParser from 'cookie-parser';
import authRoutes from './modules/auth/auth.routes';
import { apiLimiter } from './middleware/rateLimit';
import brandRoutes from './modules/brands/brand.routes';
import productRoutes from './modules/products/product.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import uploadRoutes from './modules/uploads/upload.routes';
import productAdminRoutes from './modules/products/product.admin.routes';
import shippingRoutes from './modules/shipping/shipping.routes';
import currencyRoutes from './modules/currency/currency.routes';
import checkoutRoutes from './modules/checkout/checkout.routes';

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

app.use('/api', apiLimiter);

app.use('/api/products', productRoutes);

app.use('/api/inventory', inventoryRoutes);

// Health check: tells us the API is alive
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/categories', categoryRoutes);

app.use('/api/auth', authRoutes);

app.use('/api/brands', brandRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/admin/products', productAdminRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/currency', currencyRoutes);
app.use('/api/checkout', checkoutRoutes);

// Must come after all routes
app.use(notFound);
app.use(errorHandler);

export default app;