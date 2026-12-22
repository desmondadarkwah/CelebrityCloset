export interface TrackingStep {
  status: string;
  label: string;
  done: boolean;
  current: boolean;
  at: string | null;
}

export interface TrackingInfo {
  orderNumber: string;
  status: string;
  statusLabel: string;
  placedAt: string | null;
  isException: boolean;
  steps: TrackingStep[];
  history: { status: string; label: string; at: string }[];
  canRequestReturn: boolean;
  returnDeadline: string | null;
  carrier: string | null;
  trackingNumber: string | null;
  carrierUrl: string | null;
  shippingMethod: { name: string; minDays: number; maxDays: number };
  destination: { city: string; country: string };
  items: { title: string; brand: string; image?: string; optionLabel: string; quantity: number }[];
  total: number;
}

export type ReturnReason = 'wrong_size' | 'not_as_described' | 'damaged' | 'changed_mind' | 'other';