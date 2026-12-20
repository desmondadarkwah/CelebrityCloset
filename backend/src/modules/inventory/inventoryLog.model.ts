import { Schema, model, Types } from 'mongoose';

export const STOCK_REASONS = ['restock', 'sale', 'return', 'correction', 'cancellation'] as const;
export type StockReason = (typeof STOCK_REASONS)[number];

export interface IInventoryLog {
  variant: Types.ObjectId;
  product: Types.ObjectId;
  change: number;         // +15 or -1
  reason: StockReason;
  note?: string;
  actor?: Types.ObjectId; // who did it (empty for automatic changes like sales)
  resultingStock: number; // stock right after this change
}

const inventoryLogSchema = new Schema<IInventoryLog>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'Variant', required: true, index: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    change: { type: Number, required: true },
    reason: { type: String, enum: STOCK_REASONS, required: true },
    note: { type: String, trim: true, maxlength: 200 },
    actor: { type: Schema.Types.ObjectId, ref: 'User' },
    resultingStock: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } } // logs are never edited
);

export const InventoryLog = model<IInventoryLog>('InventoryLog', inventoryLogSchema);