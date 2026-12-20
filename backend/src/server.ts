import 'dotenv/config';
import app from './app';
import { connectDB } from './config/db';
import { releaseExpiredReservations } from './modules/orders/reservation.service';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await connectDB();
    // Every minute, release stock held by checkouts that were never paid
    setInterval(() => {
      releaseExpiredReservations()
        .then((count) => count > 0 && console.log(`Released ${count} expired reservation(s)`))
        .catch((err) => console.error('Reservation clean-up failed:', err));
    }, 60 * 1000);
    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();