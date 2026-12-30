import 'dotenv/config';
import { validateEnv } from './config/env';

// Check every setting BEFORE anything else loads
const env = validateEnv();

import mongoose from 'mongoose';
import app from './app';
import { connectDB } from './config/db';
import { releaseExpiredReservations } from './modules/orders/reservation.service';

async function start() {
  try {
    await connectDB();

    // Every minute, release stock held by checkouts that were never paid
    const cleanup = setInterval(() => {
      releaseExpiredReservations()
        .then((count) => count > 0 && console.log(`Released ${count} expired reservation(s)`))
        .catch((err) => console.error('Reservation clean-up failed:', err));
    }, 60 * 1000);

    const server = app.listen(env.PORT, () => {
      console.log(`API running on port ${env.PORT} (${env.NODE_ENV})`);
    });

    // When the host restarts us: stop taking new requests, finish current ones, close the database
    const shutdown = (signal: string) => {
      console.log(`${signal} received: shutting down gracefully…`);
      clearInterval(cleanup);
      server.close(async () => {
        await mongoose.connection.close();
        console.log('Closed cleanly. Bye.');
        process.exit(0);
      });
      // If something hangs, force-quit after 10 seconds
      setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();