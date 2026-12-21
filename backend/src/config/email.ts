import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY;

// Email is optional in development: without a key we log instead of crashing
export const resend = apiKey ? new Resend(apiKey) : null;

export const EMAIL_FROM = process.env.EMAIL_FROM ?? 'Celebrity Closet <onboarding@resend.dev>';

// In development, send every email to the developer instead of the real customer
export const EMAIL_DEV_TO = process.env.EMAIL_DEV_TO;

export const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:3000';