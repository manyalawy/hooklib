export interface ShopifyEventMap {
  "orders/create": ShopifyOrder;
  "orders/updated": ShopifyOrder;
  "orders/paid": ShopifyOrder;
  "orders/cancelled": ShopifyOrder;
  "orders/fulfilled": ShopifyOrder;
  "products/create": ShopifyProduct;
  "products/update": ShopifyProduct;
  "products/delete": ShopifyProduct;
  "customers/create": ShopifyCustomer;
  "customers/update": ShopifyCustomer;
  "customers/delete": ShopifyCustomer;
  "carts/create": ShopifyCart;
  "carts/update": ShopifyCart;
  "checkouts/create": ShopifyCheckout;
  "checkouts/update": ShopifyCheckout;
  "refunds/create": ShopifyRefund;
  "app/uninstalled": ShopifyApp;
  "shop/update": ShopifyShop;
  [key: string]: unknown;
}

export interface ShopifyOrder {
  id: number;
  email: string;
  total_price: string;
  currency: string;
  financial_status: string;
  fulfillment_status: string | null;
  customer: ShopifyCustomer | null;
  line_items: Array<{ id: number; title: string; quantity: number; price: string }>;
  [key: string]: unknown;
}

export interface ShopifyProduct {
  id: number;
  title: string;
  vendor: string;
  product_type: string;
  status: string;
  [key: string]: unknown;
}

export interface ShopifyCustomer {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  [key: string]: unknown;
}

export interface ShopifyCart {
  id: string;
  token: string;
  line_items: Array<{ id: number; title: string; quantity: number }>;
  [key: string]: unknown;
}

export interface ShopifyCheckout {
  id: number;
  token: string;
  email: string;
  total_price: string;
  [key: string]: unknown;
}

export interface ShopifyRefund {
  id: number;
  order_id: number;
  [key: string]: unknown;
}

export interface ShopifyApp {
  id: number;
  [key: string]: unknown;
}

export interface ShopifyShop {
  id: number;
  name: string;
  domain: string;
  [key: string]: unknown;
}
