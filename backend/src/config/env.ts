import { z } from 'zod';

const isProd = process.env.NODE_ENV === 'production';

// Every setting the backend needs, and what counts as valid
const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    CLIENT_URL: z.string().url('must be a full address, e.g. https://celebritycloset.co.uk'),

    MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),

    JWT_SECRET: z
      .string()
      .min(isProd ? 32 : 8, isProd ? 'must be at least 32 random characters in production' : 'is too short'),
    JWT_EXPIRES_IN: z.string().default('7d'),

    CLOUDINARY_CLOUD_NAME: z.string().min(1, 'is missing'),
    CLOUDINARY_API_KEY: z.string().min(1, 'is missing'),
    CLOUDINARY_API_SECRET: z.string().min(1, 'is missing'),

    STRIPE_SECRET_KEY: z.string().regex(/^sk_(test|live)_/, 'must start with sk_test_ or sk_live_'),
    STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_', 'must start with whsec_'),

    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(),
    EMAIL_DEV_TO: z.string().optional(),

    // "false" = customers can't place orders (admins still can, for testing)
    CHECKOUT_ENABLED: z.enum(['true', 'false']).default('true'),
    // "lax" (default, safest). "none" only if the shop talks to the API directly on a different site
    COOKIE_SAMESITE: z.enum(['lax', 'none']).default('lax'),
    // How many proxies sit in front of the app, so we can find each visitor's real IP.
    // Render alone = 1. Vercel forwarding to Render = 2
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(1),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && !env.CLIENT_URL.startsWith('https://')) {
      ctx.addIssue({ code: 'custom', path: ['CLIENT_URL'], message: 'must use https:// in production' });
    }
  });

export type Env = z.infer<typeof envSchema>;

// Run once at startup. Stops the server with a clear list if anything is wrong
export function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('\n❌ The backend cannot start: some settings in .env are missing or invalid:\n');
    for (const issue of result.error.issues) {
      console.error(`   • ${issue.path.join('.')}: ${issue.message}`);
    }
    console.error('\nFix them in backend/.env (or the host\'s environment settings) and restart.\n');
    process.exit(1);
  }

  const env = result.data;

  // Warnings: worth knowing, but not a reason to stop
  if (env.NODE_ENV === 'production') {
    if (env.STRIPE_SECRET_KEY.startsWith('sk_test_')) {
      console.warn('⚠️  Stripe is in TEST mode. No real payments will be taken.');
    }
    if (!env.RESEND_API_KEY) {
      console.warn('⚠️  RESEND_API_KEY is missing. Customers will NOT receive any emails.');
    }
    if (env.CHECKOUT_ENABLED === 'false') {
      console.warn('⏸️  Checkout is PAUSED for customers (CHECKOUT_ENABLED=false).');
    }
  }

  return env;
}