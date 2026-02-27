/** Paddle Billing (v2) webhook event types and their payload shapes. */

export interface PaddleEventMap {
  "transaction.completed": PaddleTransaction;
  "transaction.updated": PaddleTransaction;
  "transaction.payment_failed": PaddleTransaction;
  "subscription.created": PaddleSubscription;
  "subscription.updated": PaddleSubscription;
  "subscription.canceled": PaddleSubscription;
  "subscription.past_due": PaddleSubscription;
  "customer.created": PaddleCustomer;
  "customer.updated": PaddleCustomer;
  [key: string]: unknown;
}

export interface PaddleTransaction {
  id: string;
  status: string;
  customer_id: string;
  currency_code: string;
  details: {
    totals: { total: string; subtotal: string; tax: string };
  } | null;
  [key: string]: unknown;
}

export interface PaddleSubscription {
  id: string;
  status: string;
  customer_id: string;
  currency_code: string;
  current_billing_period: {
    starts_at: string;
    ends_at: string;
  } | null;
  [key: string]: unknown;
}

export interface PaddleCustomer {
  id: string;
  email: string;
  name: string | null;
  locale: string;
  [key: string]: unknown;
}
