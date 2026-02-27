/** LemonSqueezy webhook event types and their payload shapes. */

export interface LemonSqueezyEventMap {
  order_created: LemonSqueezyOrder;
  order_refunded: LemonSqueezyOrder;
  subscription_created: LemonSqueezySubscription;
  subscription_updated: LemonSqueezySubscription;
  subscription_cancelled: LemonSqueezySubscription;
  subscription_payment_success: LemonSqueezySubscriptionInvoice;
  subscription_payment_failed: LemonSqueezySubscriptionInvoice;
  license_key_created: LemonSqueezyLicenseKey;
  license_key_updated: LemonSqueezyLicenseKey;
  [key: string]: unknown;
}

export interface LemonSqueezyOrder {
  id: string;
  type: "orders";
  attributes: {
    store_id: number;
    customer_id: number;
    status: string;
    total: number;
    currency: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface LemonSqueezySubscription {
  id: string;
  type: "subscriptions";
  attributes: {
    store_id: number;
    customer_id: number;
    status: string;
    renews_at: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface LemonSqueezySubscriptionInvoice {
  id: string;
  type: "subscription-invoices";
  attributes: {
    store_id: number;
    subscription_id: number;
    status: string;
    total: number;
    currency: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface LemonSqueezyLicenseKey {
  id: string;
  type: "license-keys";
  attributes: {
    store_id: number;
    order_id: number;
    key: string;
    status: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}
