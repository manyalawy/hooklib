/** Square webhook event types and their payload shapes. */

export interface SquareEventMap {
  "payment.completed": SquarePayment;
  "payment.updated": SquarePayment;
  "order.created": SquareOrder;
  "order.updated": SquareOrder;
  "customer.created": SquareCustomer;
  "customer.updated": SquareCustomer;
  "invoice.published": SquareInvoice;
  "invoice.payment_made": SquareInvoice;
  [key: string]: unknown;
}

export interface SquarePayment {
  id: string;
  status: string;
  amount_money: { amount: number; currency: string };
  location_id: string;
  order_id: string | null;
  [key: string]: unknown;
}

export interface SquareOrder {
  id: string;
  location_id: string;
  state: string;
  total_money: { amount: number; currency: string };
  [key: string]: unknown;
}

export interface SquareCustomer {
  id: string;
  given_name: string | null;
  family_name: string | null;
  email_address: string | null;
  [key: string]: unknown;
}

export interface SquareInvoice {
  id: string;
  status: string;
  order_id: string;
  payment_requests: Array<{
    computed_amount_money: { amount: number; currency: string };
  }>;
  [key: string]: unknown;
}
