import { Schema, model } from 'mongoose';

export interface IShippingMethod {
  code: string;       // 'standard', 'express'
  name: string;       // 'Standard delivery'
  price: number;      // pence (GBP)
  freeOver?: number;  // pence. Free if the subtotal is at least this
  minDays: number;
  maxDays: number;
}

export interface IShippingZone {
  name: string;
  methods: IShippingMethod[];
}

const methodSchema = new Schema<IShippingMethod>(
  {
    code: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    freeOver: { type: Number, min: 0 },
    minDays: { type: Number, required: true, min: 0 },
    maxDays: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const shippingZoneSchema = new Schema<IShippingZone>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    methods: { type: [methodSchema], default: [] },
  },
  { timestamps: true }
);

export const ShippingZone = model<IShippingZone>('ShippingZone', shippingZoneSchema);