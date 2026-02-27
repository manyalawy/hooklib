import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyShopifySignature } from "./verify.js";
import type { ShopifyEventMap } from "./types.js";

export type { ShopifyEventMap } from "./types.js";

/**
 * Shopify webhook provider.
 *
 * Shopify uses HMAC-SHA256, base64-encoded, via the `x-shopify-hmac-sha256` header.
 * The event topic is delivered in the `x-shopify-topic` header.
 */
export const shopify: WebhookProvider<ShopifyEventMap> = {
  name: "shopify",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyShopifySignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<ShopifyEventMap> {
    const topic = headers["x-shopify-topic"];
    if (!topic) {
      throw new WebhookParseError(
        "shopify",
        "Missing x-shopify-topic header",
      );
    }

    try {
      const body = JSON.parse(rawBody);
      return {
        type: topic,
        data: body,
        raw: body,
        id: headers["x-shopify-webhook-id"],
      };
    } catch {
      throw new WebhookParseError("shopify", "Invalid JSON payload");
    }
  },
};
