import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

// Middleware
import { notFound } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimit';

// Routes
import webhookRoutes from './modules/webhooks/stripe.webhook';
import authRoutes from './modules/auth/auth.routes';
import accountRoutes from './modules/account/account.routes';
import categoryRoutes from './modules/categories/category.routes';
import brandRoutes from './modules/brands/brand.routes';
import productRoutes from './modules/products/product.routes';
import productAdminRoutes from './modules/products/product.admin.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import uploadRoutes from './modules/uploads/upload.routes';
import shippingRoutes from './modules/shipping/shipping.routes';
import shippingAdminRoutes from './modules/shipping/shipping.admin.routes';
import currencyRoutes from './modules/currency/currency.routes';
import checkoutRoutes from './modules/checkout/checkout.routes';
import discountRoutes from './modules/discounts/discount.routes';
import discountAdminRoutes from './modules/discounts/discount.admin.routes';
import newsletterRoutes from './modules/newsletter/newsletter.routes';
import newsletterAdminRoutes from './modules/newsletter/newsletter.admin.routes';
import orderAdminRoutes from './modules/orders/order.admin.routes';
import trackingRoutes from './modules/orders/tracking.routes';
import statsRoutes from './modules/admin/stats.routes';
import reviewRoutes from './modules/reviews/review.routes';
import reviewAdminRoutes from './modules/reviews/review.admin.routes';

const app = express();

// On the live server, requests come through proxies (Render, and Vercel in front of it).
// TRUST_PROXY = how many, so req.ip is the VISITOR's real IP and rate limits apply per visitor
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1));
}

// ---------- 1. Security ----------
app.use(helmet());

// Only our frontend is allowed to call this API
app.use(
  cors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:3000',
    credentials: true,
  })
);

// ---------- 2. Stripe webhook ----------
// MUST come before express.json(): Stripe signatures need the raw, unparsed body.
// Also before the rate limiter, so Stripe is never blocked.
app.use('/api/webhooks', webhookRoutes);

// ---------- 3. Body parsing, cookies, rate limiting ----------
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api', apiLimiter);

// ---------- 4. Routes ----------
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Shows which IP the server thinks you have, to check TRUST_PROXY after deploying
app.get('/api/whoami', (req, res) => {
  res.json({ ip: req.ip });
});

// Public
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/products', productRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/currency', currencyRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/discounts', discountRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/orders', trackingRoutes);
app.use('/api/reviews', reviewRoutes);

// Signed-in customers
app.use('/api/account', accountRoutes);

// Admin
app.use('/api/admin/stats', statsRoutes);
app.use('/api/admin/products', productAdminRoutes);
app.use('/api/admin/orders', orderAdminRoutes);
app.use('/api/admin/reviews', reviewAdminRoutes);
app.use('/api/admin/shipping', shippingAdminRoutes);
app.use('/api/admin/discounts', discountAdminRoutes);
app.use('/api/admin/newsletter', newsletterAdminRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/uploads', uploadRoutes);

// ---------- 5. Errors (must come last) ----------
app.use(notFound);
app.use(errorHandler);

export default app;