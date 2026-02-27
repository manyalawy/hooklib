/** Stripe webhook event types and their payload shapes. */

export interface StripeEventMap {
  "charge.succeeded": StripeCharge;
  "charge.failed": StripeCharge;
  "charge.refunded": StripeCharge;
  "charge.captured": StripeCharge;
  "charge.dispute.created": StripeDispute;
  "charge.dispute.closed": StripeDispute;
  "customer.created": StripeCustomer;
  "customer.updated": StripeCustomer;
  "customer.deleted": StripeCustomer;
  "customer.subscription.created": StripeSubscription;
  "customer.subscription.updated": StripeSubscription;
  "customer.subscription.deleted": StripeSubscription;
  "customer.subscription.trial_will_end": StripeSubscription;
  "invoice.created": StripeInvoice;
  "invoice.finalized": StripeInvoice;
  "invoice.paid": StripeInvoice;
  "invoice.payment_succeeded": StripeInvoice;
  "invoice.payment_failed": StripeInvoice;
  "payment_intent.created": StripePaymentIntent;
  "payment_intent.succeeded": StripePaymentIntent;
  "payment_intent.payment_failed": StripePaymentIntent;
  "checkout.session.completed": StripeCheckoutSession;
  "checkout.session.expired": StripeCheckoutSession;
  "account.updated": StripeAccount;
  [key: string]: unknown;
}

export interface StripeCharge {
  id: string;
  object: "charge";
  amount: number;
  currency: string;
  status: string;
  customer: string | null;
  description: string | null;
  [key: string]: unknown;
}

export interface StripeDispute {
  id: string;
  object: "dispute";
  amount: number;
  charge: string;
  status: string;
  [key: string]: unknown;
}

export interface StripeCustomer {
  id: string;
  object: "customer";
  email: string | null;
  name: string | null;
  [key: string]: unknown;
}

export interface StripeSubscription {
  id: string;
  object: "subscription";
  status: string;
  customer: string;
  current_period_start: number;
  current_period_end: number;
  [key: string]: unknown;
}

export interface StripeInvoice {
  id: string;
  object: "invoice";
  customer: string;
  total: number;
  currency: string;
  status: string;
  [key: string]: unknown;
}

export interface StripePaymentIntent {
  id: string;
  object: "payment_intent";
  amount: number;
  currency: string;
  status: string;
  customer: string | null;
  [key: string]: unknown;
}

export interface StripeCheckoutSession {
  id: string;
  object: "checkout.session";
  customer: string | null;
  customer_email: string | null;
  payment_status: string;
  status: string;
  [key: string]: unknown;
}

export interface StripeAccount {
  id: string;
  object: "account";
  [key: string]: unknown;
}
