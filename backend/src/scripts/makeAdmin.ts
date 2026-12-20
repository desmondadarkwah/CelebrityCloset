import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { User } from '../modules/users/user.model';

async function main() {
  const email = process.argv[2]?.toLowerCase();

  if (!email) {
    console.error('Usage: npm run make-admin -- someone@example.com');
    process.exit(1);
  }

  await connectDB();

  const user = await User.findOneAndUpdate(
    { email },
    { role: 'admin' },
    { returnDocument: 'after' }
  );

  if (user) {
    console.log(`✅ ${user.email} is now an admin`);
  } else {
    console.error(`❌ No user found with email ${email}`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});