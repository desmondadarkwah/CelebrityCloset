import { Schema, model } from 'mongoose';

const counterSchema = new Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

const Counter = model('Counter', counterSchema);

// Atomic: even if 100 orders arrive at once, each gets a unique number
export async function nextOrderNumber(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { name: 'order' },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return `CC-${String(counter.seq).padStart(6, '0')}`;
}