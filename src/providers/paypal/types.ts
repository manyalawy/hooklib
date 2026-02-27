/** PayPal webhook event types and their payload shapes. */

export interface PayPalEventMap {
  "payment.sale.completed": PayPalSale;
  "payment.sale.refunded": PayPalSale;
  "payment.capture.completed": PayPalCapture;
  "payment.capture.refunded": PayPalCapture;
  "billing.subscription.created": PayPalSubscription;
  "billing.subscription.activated": PayPalSubscription;
  "billing.subscription.cancelled": PayPalSubscription;
  "checkout.order.approved": PayPalOrder;
  "checkout.order.completed": PayPalOrder;
  [key: string]: unknown;
}

export interface PayPalSale {
  id: string;
  state: string;
  amount: { total: string; currency: string };
  payment_mode: string;
  parent_payment: string;
  [key: string]: unknown;
}

export interface PayPalCapture {
  id: string;
  status: string;
  amount: { currency_code: string; value: string };
  [key: string]: unknown;
}

export interface PayPalSubscription {
  id: string;
  status: string;
  plan_id: string;
  start_time: string;
  subscriber: { email_address: string } | null;
  [key: string]: unknown;
}

export interface PayPalOrder {
  id: string;
  status: string;
  intent: string;
  purchase_units: Array<{
    amount: { currency_code: string; value: string };
  }>;
  [key: string]: unknown;
}
